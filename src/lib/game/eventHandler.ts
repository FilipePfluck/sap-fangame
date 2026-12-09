import { AbilityContext, ShopState, Team, Trigger } from "@/lib/types";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { LOG_LEVEL, logFor } from "@/lib/utils/log";
import { orderByAttack } from "@/lib/utils/random";
import { Ability } from "@/lib/pets/ability";
import { isAbilityPerk } from "@/lib/perks/perk";
import { triggerEffect } from "@/lib/perks";
import { Board } from "@/lib/board/board";

const TRIGGER_ORDER = [
  Trigger.start_of_turn,
  Trigger.end_turn,
  Trigger.before_attack,
  Trigger.after_attack,
  Trigger.sell,
  Trigger.pet_buy,
  Trigger.food_buy,
  Trigger.summoned,
  Trigger.start_of_battle,
  Trigger.level_up,
  Trigger.knock_out,
  Trigger.hurt,
  Trigger.ate_food,
  Trigger.transformed,
  Trigger.faint,
];

export type LocatedPair = {
  source: LocatedPet;
  activated: LocatedPet;
};

const sortPair = (pair: LocatedPair) => pair.activated.pet.getAttack();

export const EMPTY_SHOP: Readonly<ShopState> = { pets: [], foods: [] };

export class EventHandler {
  readonly playerTeam: Board;
  private readonly enemyTeam?: Board;
  private readonly baseContext: Partial<AbilityContext>;

  static forBattle(
    playerTeam: Board,
    enemyTeam: Board,
    ctx?: Partial<AbilityContext>
  ): EventHandler {
    return new EventHandler(playerTeam, { ...ctx, enemyTeam  });
  }

  constructor(playerTeam: Board, ctx: Partial<AbilityContext>) {
    this.playerTeam = playerTeam;
    if (ctx.enemyTeam) {
      this.enemyTeam = ctx.enemyTeam;
      ctx.inShop = false;
    } else ctx.inShop = true;
    this.baseContext = ctx;

    if (this.playerTeam.getTeam() == Team.ENEMY)
      logFor(
        LOG_LEVEL.WARNING,
        "EventHandler was provided a PlayerTeam that is actually an Enemy board!"
      );

    if (this.enemyTeam?.getTeam() == Team.PLAYER)
      logFor(
        LOG_LEVEL.WARNING,
        "EventHandler was provided an EnemyTeam that is actually a Player board!"
      );
  }

  getGold = () => this.baseContext.gold?.delta ?? 0;
  getShop = () => this.baseContext.shop ?? EMPTY_SHOP;

  private resolveFaint() {
    let acted = false;
    const willMarch = {
      player: this.playerTeam.getFaintQueue().length > 0,
      enemy: this.enemyTeam
        ? this.enemyTeam.getFaintQueue().length > 0
        : false,
    };

    this.playerTeam.clearFaintQueue();
    if (this.enemyTeam) this.enemyTeam.clearFaintQueue();

    // TODO - Player and Opponent team should resolve summons based on attack order, rather than always player first
    if (this.playerTeam.hasSummons()) {
    }
    acted = this.playerTeam.resolveSummonQueue() || acted;
    if (this.enemyTeam && this.enemyTeam.hasSummons())
      acted = this.enemyTeam.resolveSummonQueue() || acted;

    if (acted) this.fireAllStoredTriggers();

    if (willMarch.player && !this.baseContext.inShop) this.playerTeam.march();
    if (this.enemyTeam && willMarch.enemy) this.enemyTeam.march();
  }

  // Used for sourceless events (ex: start of turn, end turn, start of battle)
  activateAllFor(trigger: Trigger) {
    this.activateFor(trigger, [
      ...this.playerTeam.getAbilityFor(trigger),
      ...this.playerTeam.getPerkAbilityFor(trigger),
      ...(this.enemyTeam
        ? [
            ...this.enemyTeam.getAbilityFor(trigger),
            ...this.enemyTeam.getPerkAbilityFor(trigger),
          ]
        : []),
    ]);

    // Special case for Start of Turn - when fired, it resets all pet's temporary stats
    if (trigger == Trigger.start_of_turn)
      this.playerTeam.getLiving().forEach((p) => {
        p.clearTemporaryStats();
        p.clearAbilityActivation();
      });
  }

  activateFor(trigger: Trigger, target: LocatedPet[]) {
    for (const ref of target) ref.pet.logEvent(trigger);
    this.fireAllStoredTriggers();
  }

  // Fire all stored triggers present on both boards, including triggers generated
  // while resolving existing triggers (ex: Blowfish sniping Blowfish)
  fireAllStoredTriggers() {
    let allTriggersResolved = false;

    while (!allTriggersResolved) {
      allTriggersResolved = true;
      for (const trigger of TRIGGER_ORDER)
        allTriggersResolved = this.fireStoredEvents(trigger);
    }

    // Recursively calls fireAllStoredTriggers until all faints and subsequent events are handled
    this.resolveFaint();
  }

  // Returns true if it resolved any triggers, false if not
  private fireStoredEvents(trigger: Trigger): boolean {
    const eventSource = [
      ...this.playerTeam.getEventsFor(trigger),
      ...(this.enemyTeam ? this.enemyTeam.getEventsFor(trigger) : []),
    ];

    if (eventSource.length > 0) {
      logFor(
        LOG_LEVEL.VERBOSE,
        `\t${Trigger[trigger]} event:\t${eventSource.map((p) => p.pet.toString()).join(",\t")}`
      );
      this.fireFor(trigger, eventSource);
    }
    return eventSource.length == 0;
  }

  private fireFor(trigger: Trigger, pets: LocatedPet[]) {
    let { activatedPet, activatedPerk } = this.getLocatedPairs(trigger, pets);

    while (activatedPet.length > 0 && activatedPerk.length > 0) {
      activatedPet = orderByAttack(activatedPet, sortPair);
      activatedPerk = orderByAttack(activatedPerk, sortPair);

      const petAttack = activatedPet.at(-1)!.activated.pet.getAttack();
      const perkAttack = activatedPerk.at(-1)!.activated.pet.getAttack();
      const usePetQueue = petAttack > perkAttack;

      if (usePetQueue) {
        const activated = activatedPet.pop() as LocatedPair;
        this.firePetAbility(trigger, activated);
        this.attemptTigerRetrigger(trigger, activated);
      } else {
        const activated = activatedPerk.pop() as LocatedPair;
        this.firePerkAbility(trigger, activated);
      }
    }

    activatedPet = orderByAttack(activatedPet, sortPair);
    // TODO - I don't think this properly updates attack order
    for (const pet of activatedPet.reverse()) {
      this.firePetAbility(trigger, pet);
      this.attemptTigerRetrigger(trigger, pet);
      activatedPet = orderByAttack(activatedPet, sortPair);
    }

    activatedPerk = orderByAttack(activatedPerk, sortPair);
    // TODO - I don't think this properly updates attack order
    for (const pet of activatedPerk.reverse()) {
      this.firePerkAbility(trigger, pet);
      activatedPerk = orderByAttack(activatedPerk, sortPair);
    }
  }

  private firePetAbility(
    trigger: Trigger,
    locatedPair: LocatedPair,
    override?: number
  ) {
    const { source, activated } = locatedPair;
    if (source.pet == null) return;
    if (activated.pet == null) return;
    if (!activated.pet.hasAbility(trigger)) return;
    const doesNotActivateFor = activated.pet.getStatic().doesNotActivate;
    if (doesNotActivateFor && doesNotActivateFor.includes(source.pet.getType()))
      return;

    const ctx = this.getContext(source, activated);
    if (override) ctx.level = override;
    const ability = activated.pet.getAbilities().get(trigger) as Ability;
    ability.fn(ctx);
  }

  private attemptTigerRetrigger(trigger: Trigger, locatedPair: LocatedPair) {
    // Does not activate in shop
    if (this.baseContext.inShop) return;

    const { activated } = locatedPair;
    if (this.enemyTeam == undefined && activated.team == Team.ENEMY)
      throw new Error(
        "Attempting to activate ability for enemy team without enemy"
      );
    const board =
      activated.team == Team.PLAYER
        ? this.playerTeam
        : (this.enemyTeam as Board);
    if (activated.pet == null) return;
    const petBehind = board.behind(activated.index)[0];
    if (petBehind == null) return;
    if (petBehind.getType() !== "Tiger") return;

    this.firePetAbility(trigger, locatedPair, petBehind.getLevel());
  }

  private firePerkAbility(trigger: Trigger, locatedPair: LocatedPair) {
    const { source, activated } = locatedPair;
    if (activated.pet == null) return;

    const perk = activated.pet.getPerk();
    if (!isAbilityPerk(perk)) return;
    if (perk.trigger !== trigger) return;

    triggerEffect(perk, this.getContext(source, activated));
  }

  /**
   * DO NOT EXTEND OFF THIS.  This is a temporary piece of bridge code - the
   * Battle class itself should directly hold context in the future.
   **/
  private getContext(
    source: LocatedPet,
    activated: LocatedPet
  ): AbilityContext {
    if (this.enemyTeam == undefined)
      return {
        ...this.baseContext,
        source: source,
        self: activated,
        team: this.playerTeam,
        level: activated.pet.getLevel(),
      };

    const team =
      source.team == Team.PLAYER ? this.playerTeam : this.enemyTeam;
    const enemyTeam =
      source.team == Team.PLAYER ? this.enemyTeam : this.playerTeam;

    return {
      ...this.baseContext,
      source: source,
      self: activated,
      team,
      enemyTeam,
      level: activated.pet.getLevel(),
    };
  }

  private getLocatedPairs(
    trigger: Trigger,
    eventSource: LocatedPet[]
  ): {
    activatedPet: LocatedPair[];
    activatedPerk: LocatedPair[];
  } {
    const potentiallyActivated = this.getActivatedBy(trigger);

    const output = {
      activatedPerk: [] as LocatedPair[],
      activatedPet: [] as LocatedPair[],
    };

    // "Sourceless" triggers short circuit
    switch (trigger) {
      case Trigger.start_of_battle:
      case Trigger.start_of_turn:
      case Trigger.end_turn:
        return {
          activatedPerk: potentiallyActivated.perk.map((loc) =>
            Object.create({ source: loc, activated: loc })
          ),
          activatedPet: potentiallyActivated.pet.map((loc) =>
            Object.create({ source: loc, activated: loc })
          ),
        };
    }

    for (const source of eventSource) {
      for (const activated of potentiallyActivated.pet) {
        if (activated.isActivatedBy(trigger, source))
          output.activatedPet.push({ source, activated });
      }
      for (const activated of potentiallyActivated.perk) {
        const perk = activated.pet.getPerk();
        if (!isAbilityPerk(perk))
          throw new Error("Should not have an ability perk here");
        if (activated.isActivatedByRelation(perk.relation, source))
          output.activatedPerk.push({ source, activated });
      }
    }
    return output;
  }

  private getActivatedBy(trigger: Trigger) {
    return {
      perk: [
        ...this.playerTeam.getPerkAbilityFor(trigger),
        ...this.playerTeam.getFaintQueue(),
        ...(this.enemyTeam
          ? [
              ...this.enemyTeam.getPerkAbilityFor(trigger),
              ...this.enemyTeam.getFaintQueue(),
            ]
          : []),
      ].filter((loc) => loc.pet.perkHasAbility(trigger)),
      pet: [
        ...this.playerTeam.getAbilityFor(trigger),
        ...this.playerTeam.getFaintQueue(),
        ...(this.enemyTeam
          ? [
              ...this.enemyTeam.getAbilityFor(trigger),
              ...this.enemyTeam.getFaintQueue(),
            ]
          : []),
      ],
    };
  }
}