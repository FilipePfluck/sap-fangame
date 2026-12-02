import {
  AbilityContext,
  ApiBoard,
  BattleStep,
  PetData,
  StaticPet,
  Team,
  Trigger,
} from "@/lib/types";
import { triggerEffect } from "@/lib/perks";
import { PET_REGISTRY } from "@/lib/pets";
import { MAX_ROUNDS } from "@/lib/rules";
import { isAbilityPerk } from "@/lib/perks/perk";
import { Board } from "@/lib/game/board";
import { sortAscending } from "@/lib/utils/random";
import { LOG_LEVEL, logFor } from "@/lib/utils/log";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { Ability } from "@/lib/pets/ability";

export type BattleResult = "WIN" | "DRAW" | "LOSS" | undefined;

export type BattleSimulationResult = {
  result: BattleResult;
  steps: BattleStep[];
};


export function simulateBattle(
  playerTeam: (PetData | null)[],
  opponentTeam: (PetData | null)[],
  petRegistry?: Record<string, StaticPet>
): BattleSimulationResult {
  return new Battle(playerTeam, opponentTeam, petRegistry).result;
}

export class Battle {
  private readonly playerTeam: Board;
  private readonly opponentTeam: Board;
  private readonly petRegistry: Record<string, StaticPet> = PET_REGISTRY;

  result: BattleSimulationResult = { result: undefined, steps: [] };
  totalRounds: number = 0;

  constructor(
    playerTeam: ApiBoard,
    opponentTeam: ApiBoard,
    petRegistry?: Record<string, StaticPet>
  ) {
    this.petRegistry = petRegistry ?? this.petRegistry;
    this.playerTeam = new Board(playerTeam, Team.PLAYER);
    this.opponentTeam = new Board(opponentTeam, Team.ENEMY);

    this.simulate();
  }

  private simulate() {
    logFor(LOG_LEVEL.STANDARD, this.logBoard("> Before Battle"));
    this.recordBattleStep("Battle start");

    this.forceActivateAll(Trigger.start_of_battle);
    this.fireAllStoredTriggers();
    this.resolveFaint();

    this.updateResult();

    while (this.result.result == undefined) {
      this.totalRounds++;
      logFor(LOG_LEVEL.STANDARD, this.logBoard(`> Round ${this.totalRounds}`));

      const playerFront = this.playerTeam.front()[0];
      const enemyFront = this.opponentTeam.front()[0];

      playerFront.logEvent(Trigger.before_attack);
      enemyFront.logEvent(Trigger.before_attack);
      this.fireAllStoredTriggers();

      const description = `${playerFront.toString()} attacks ${enemyFront.toString()}.`;
      logFor(LOG_LEVEL.STANDARD, "\t" + description);
      const dmgToOpponent = playerFront.attack(enemyFront);
      const dmgToPlayer = enemyFront.attack(playerFront);

      playerFront.logEvent(Trigger.after_attack);
      enemyFront.logEvent(Trigger.after_attack);

      this.resolveFaint();

      // Newly generated triggers include KO

      this.recordBattleStep(description);
      this.updateResult();
    }
  }

  private recordBattleStep(desc: string) {
    this.result.steps.push({
      attackerTeam: this.playerTeam.getLiving().map((p) => p.getData()),
      defenderTeam: this.opponentTeam.getLiving().map((p) => p.getData()),
      description: desc,
    });
  }

  private resolveFaint() {
    this.playerTeam.removeFainted();
    this.opponentTeam.removeFainted();

    const faintedQueue = [
      ...this.playerTeam.getFaintQueue(),
      ...this.opponentTeam.getFaintQueue(),
    ];

    this.fireFor(Trigger.faint, faintedQueue);
    this.fireAllStoredTriggers();

    this.playerTeam.clearFaintQueue();
    this.opponentTeam.clearFaintQueue();

    this.playerTeam.resolveSummonQueue();
    this.opponentTeam.resolveSummonQueue();

    this.fireAllStoredTriggers();
  }

  // Used for global events (ex: start_of_battle) that do not have a Pet as a source
  private forceActivateAll(trigger: Trigger) {
    const activated: LocatedPet[] = [
      ...this.playerTeam.getAbilityFor(trigger),
      ...this.opponentTeam.getAbilityFor(trigger),
    ];

    for (const ref of activated) ref.pet.logEvent(trigger);
    this.fireFor(trigger, activated);
  }

  // Fire all stored triggers present on both boards, including triggers generated
  // while resolving existing triggers (ex: Blowfish sniping Blowfish)
  private fireAllStoredTriggers() {
    const triggerOrder: Trigger[] = [
      Trigger.before_attack,
      Trigger.after_attack,
      Trigger.ate_food,
      Trigger.summoned,
      Trigger.hurt,
      Trigger.knock_out,
    ];
    let allTriggersResolved = false;

    while (!allTriggersResolved) {
      allTriggersResolved = true;
      for (const trigger of triggerOrder)
        allTriggersResolved = this.fireStoredEvents(trigger);
    }
  }

  // Returns true if it resolved any triggers, false if not
  private fireStoredEvents(trigger: Trigger): boolean {
    const eventSource = [
      ...this.playerTeam.getEventsFor(trigger),
      ...this.opponentTeam.getEventsFor(trigger),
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
    const { activatedPet, activatedPerk } = this.getLocatedPairs(trigger, pets);

    console.log(`Initial perk queue: ${activatedPerk.map(p => p.activated.pet.toString())}`);
    while (activatedPet.length > 0 || activatedPerk.length > 0) {
      activatedPet.sort((a, b) =>
        sortAscending(a.activated.pet.getAttack(), b.activated.pet.getAttack())
      );
      activatedPerk.sort((a, b) =>
        sortAscending(a.activated.pet.getAttack(), b.activated.pet.getAttack())
      );

      let usePetQueue = false;
      if (activatedPet.length == 0 && activatedPerk.length > 0) break;
      else if (activatedPerk.length == 0) usePetQueue = true;
      else if (activatedPet.length == 0) usePetQueue = false;
      else {
        const petAttack = activatedPet.at(-1)!.activated.pet.getAttack();
        const perkAttack = activatedPerk.at(-1)!.activated.pet.getAttack();
        usePetQueue = petAttack > perkAttack;
      }

      if (usePetQueue) {
        const activated = activatedPet.pop() as LocatedPair;
        this.firePetAbility(trigger, activated);
        this.attemptTigerRetrigger(trigger, activated);
      } else {
        const activated = activatedPerk.pop() as LocatedPair;
        this.firePerkAbility(trigger, activated);
      }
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
    const { activated } = locatedPair;
    const board =
      activated.team == Team.PLAYER ? this.playerTeam : this.opponentTeam;
    if (activated.pet == null) return;
    const petBehind = board.behind(activated.pet.getId());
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

  private updateResult(): void {
    const attackerTeam = this.playerTeam.getLiving();
    const defenderTeam = this.opponentTeam.getLiving();

    if (attackerTeam.length == 0) this.result.result = "LOSS";
    if (defenderTeam.length == 0) this.result.result = "WIN";
    if (attackerTeam.length == 0 && defenderTeam.length == 0)
      this.result.result = "DRAW";
    if (this.totalRounds == MAX_ROUNDS) this.result.result = "DRAW";
  }

  /**
   * DO NOT EXTEND OFF THIS.  This is a temporary piece of bridge code - the
   * Battle class itself should directly hold context in the future.
   **/
  private getContext(
    source: LocatedPet,
    activated: LocatedPet
  ): AbilityContext {
    const team =
      source.team == Team.PLAYER ? this.playerTeam : this.opponentTeam;
    const enemyTeam =
      source.team == Team.PLAYER ? this.opponentTeam : this.playerTeam;

    return {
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
    const potentiallyActivated = {
      perk: [
        ...this.playerTeam.getPerkAbilityFor(trigger),
        ...this.opponentTeam.getPerkAbilityFor(trigger),
      ],
      pet: [
        ...this.playerTeam.getAbilityFor(trigger),
        ...this.opponentTeam.getAbilityFor(trigger),
      ],
    };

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
        console.log(`Activated defined: ${activated.pet.toString()}`);
        console.log(`Source defined: ${source.pet.toString()}`);
        if (activated.isActivatedBy(trigger, source))
          output.activatedPet.push({ source, activated });
      }
      for (const activated of potentiallyActivated.perk) {
        if (activated.pet.perkHasAbility(trigger))
          output.activatedPerk.push({ source, activated });
      }
    }
    return output;
  }

  private logBoard(msg?: string) {
    const log = [];
    if (msg) log.push(msg);
    log.push("-- PLAYER BOARD:\t" + this.playerTeam.toString());
    log.push("-- OPPONENT BOARD:\t" + this.opponentTeam.toString());
    return log.join("\n");
  }
}

export type LocatedPair = {
  source: LocatedPet;
  activated: LocatedPet;
};
