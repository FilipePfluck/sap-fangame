import {
  AbilityContext,
  AbilityRelation,
  AbilityResponse,
  ApiBoard,
  BattleStep,
  PetData,
  StaticPet,
  Team,
  Trigger,
} from "@/lib/types";
import { PetInstance } from "@/lib/game/pet";
import { triggerEffect } from "@/lib/perks/trigger-functions";
import { PET_REGISTRY } from "@/lib/pets";
import { MAX_ROUNDS } from "@/lib/game/rules";
import { isTriggerPerk } from "@/lib/game/perk";
import { Board } from "@/lib/game/board";
import { sortAscending } from "@/lib/utils/random";
import { LOG_LEVEL, logFor } from "@/lib/utils/log";
import { LocatedPet } from "@/lib/game/locatedPet";

export type BattleResult = "WIN" | "DRAW" | "LOSS" | undefined;

export type BattleSimulationResult = {
  result: BattleResult;
  steps: BattleStep[];
};

type BattleAbility = { fn: (ctx: AbilityContext) => AbilityResponse };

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
    this.playerTeam = new Board(playerTeam);
    this.opponentTeam = new Board(opponentTeam);

    this.simulate();
  }

  private simulate() {
    logFor(LOG_LEVEL.STANDARD, this.logBoard("> Before Battle"));
    this.recordBattleStep("Battle start");

    this.fireAll(Trigger.start_of_battle);
    this.fireAllStoredTriggers();
    this.resolveFaint();

    this.updateResult();

    while (this.result.result == undefined) {
      this.totalRounds++;
      logFor(LOG_LEVEL.STANDARD, this.logBoard(`> Round ${this.totalRounds}`));

      const playerFront = this.playerTeam.front()[0];
      const enemyFront = this.opponentTeam.front()[0];

      playerFront.logTrigger(Trigger.before_attack);
      enemyFront.logTrigger(Trigger.before_attack);

      const description = `${playerFront.toString()} attacks ${enemyFront.toString()}.`;
      logFor(LOG_LEVEL.STANDARD, "\t" + description);
      const { dmgToPlayer, dmgToOpponent } = playerFront.attack(enemyFront);

      playerFront.logTrigger(Trigger.after_attack);
      enemyFront.logTrigger(Trigger.after_attack);

      this.fireAllStoredTriggers();
      this.resolveFaint();

      // Newly generated triggers include KO
      this.fireAllStoredTriggers();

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
      ...this.playerTeam
        .getFaintQueue()
        .map((r) => this.getLocatedPet(r.pet, Team.PLAYER, r.index)),
      ...this.opponentTeam
        .getFaintQueue()
        .map((r) => this.getLocatedPet(r.pet, Team.ENEMY, r.index)),
    ];

    this.fireFor(
      Trigger.faint,
      this.getLocatedPairs(Trigger.faint, faintedQueue)
    );

    this.playerTeam.clearFaintQueue();
    this.opponentTeam.clearFaintQueue();

    this.playerTeam.resolveSummonQueue();
    this.opponentTeam.resolveSummonQueue();

    this.fireStoredTriggers(Trigger.summoned);
  }

  private logAndFireFront(trigger: Trigger) {
    const playerPet = this.playerTeam.front()[0];
    const enemyPet = this.opponentTeam.front()[0];

    const pets: LocatedPet[] = [];
    if (playerPet) pets.push(this.getLocatedPet(playerPet, Team.PLAYER));
    if (enemyPet) pets.push(this.getLocatedPet(enemyPet, Team.ENEMY));

    pets.forEach((located) => located.pet.logTrigger(trigger));

    const potentiallyActivated = [
      ...this.playerTeam
        .getAbilityFor(trigger)
        .map((r) => new LocatedPet(r.pet, Team.PLAYER, r.index)),
      ...this.opponentTeam
        .getAbilityFor(trigger)
        .map((r) => new LocatedPet(r.pet, Team.ENEMY, r.index)),
    ];

    this.fireFor(trigger, this.getLocatedPairs(trigger, potentiallyActivated));
  }

  private fireFor(trigger: Trigger, pets: LocatedPair[]) {
    while (pets.length > 0) {
      pets.sort((a, b) =>
        sortAscending(a.activated.pet.getAttack(), b.activated.pet.getAttack())
      );
      const pair = pets.pop();
      if (pair == undefined) break;
      this.fireAt(trigger, pair);
    }
  }

  // TODO - Confirm if this is the same as `fireAllStoredTriggers`
  private fireAll(trigger: Trigger) {
    const potentiallyActivated: LocatedPet[] = [
      ...this.playerTeam
        .getAbilityFor(trigger)
        .map((ref) =>
          Object({ pet: ref.pet, index: ref.index, team: Team.PLAYER })
        ),
      ...this.opponentTeam
        .getAbilityFor(trigger)
        .map((ref) =>
          Object({ pet: ref.pet, index: ref.index, team: Team.ENEMY })
        ),
    ];

    for (const activated of potentiallyActivated) activated.pet.logTrigger(trigger);
    this.fireFor(trigger, this.getLocatedPairs(trigger, potentiallyActivated));
  }

  // Fire all stored triggers present on both boards, including triggers generated
  // while resolving existing triggers (ex: Blowfish sniping Blowfish)
  private fireAllStoredTriggers() {
    const triggerOrder: Trigger[] = [Trigger.after_attack, Trigger.hurt, Trigger.knock_out];
    let allTriggersResolved = false;

    while (!allTriggersResolved) {
      allTriggersResolved = true;
      for (const trigger of triggerOrder)
        allTriggersResolved = this.fireStoredTriggers(trigger);
    }
  }

  // Returns true if it resolved any triggers, false if not
  private fireStoredTriggers(trigger: Trigger): boolean {
    const potentiallyActivated = [
      ...this.playerTeam
        .getTriggersFor(trigger)
        .map((ref) => this.getLocatedPet(ref.pet, Team.PLAYER)),
      ...this.opponentTeam
        .getTriggersFor(trigger)
        .map((ref) => this.getLocatedPet(ref.pet, Team.ENEMY)),
    ];

    if (potentiallyActivated.length > 0)
      logFor(
        LOG_LEVEL.VERBOSE,
        `\tFiring ${Trigger[trigger]} for:\t${potentiallyActivated.map((p) => p.pet.toString()).join(",\t")}`
      );

    this.fireFor(trigger, this.getLocatedPairs(trigger, potentiallyActivated));
    return potentiallyActivated.length == 0;
  }

  private fireAt(trigger: Trigger, locatedPair: LocatedPair) {
    this.firePetAbility(trigger, locatedPair);
    this.firePerkAbility(trigger, locatedPair);
    this.attemptTigerRetrigger(trigger, locatedPair);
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

    const ctx = this.getContext(source, activated);
    if (override) ctx.level = override;
    const ability = activated.pet.getAbilities().get(trigger) as BattleAbility;
    const msg = ability.fn(ctx);

    logFor(
      LOG_LEVEL.VERBOSE,
      [
        "-- AbilityResponse",
        `\tTargets: ${msg.target.map((p) => p.toString()).join(", ")}`,
        `\tChange: ${msg.change}`,
      ].join("\n")
    );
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
    if (!isTriggerPerk(perk)) return;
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
      source: source.pet,
      sourceIndex: source.index,
      self: activated.pet,
      selfIndex: activated.index,
      team,
      enemyTeam,
      level: activated.pet.getLevel(),
    };
  }
  private getLocatedPairs(
    trigger: Trigger,
    potentiallyActivated: LocatedPet[]
  ) {
    const sources: LocatedPet[] = [
      ...this.playerTeam
        .getTriggersFor(trigger)
        .map((r) => new LocatedPet(r.pet, Team.PLAYER, r.index)),
      ...this.opponentTeam
        .getTriggersFor(trigger)
        .map((r) => new LocatedPet(r.pet, Team.ENEMY, r.index)),
    ];

    const locatedPairs: LocatedPair[] = [];
    for (const source of sources) {
      for (const activated of potentiallyActivated) {
        if (activated.isActivatedBy(trigger, source))
          locatedPairs.push({ source, activated });
      }
    }
    return locatedPairs;
  }

  private logBoard(msg?: string) {
    const log = [];
    if (msg) log.push(msg);
    log.push("-- PLAYER BOARD:\t" + this.playerTeam.toString());
    log.push("-- OPPONENT BOARD:\t" + this.opponentTeam.toString());
    return log.join("\n");
  }

  private getLocatedPet(
    pet: PetInstance,
    team: Team,
    index?: number
  ): LocatedPet {
    const board = team == Team.PLAYER ? this.playerTeam : this.opponentTeam;
    return new LocatedPet(pet, index ?? board.getIndexOf(pet.getId()), team);
  }
}

export type LocatedPair = {
  source: LocatedPet;
  activated: LocatedPet;
};
