import {
  AbilityResponse,
  ApiBoard,
  BattleAbilityContext,
  BattleStep,
  PetData,
  StaticPet,
  SummonRequest,
  Trigger,
} from "@/lib/types";
import { clonePetInstance } from "@/lib/utils/clone";
import { compactApiBoard } from "@/lib/game/merge";
import { PetInstance } from "@/lib/game/pet";
import { triggerEffect } from "@/lib/perks/trigger-functions";
import { PET_REGISTRY } from "@/lib/pets";
import { LOG_LEVEL, LOGGING, MAX_ROUNDS } from "@/lib/game/rules";
import { isTriggerPerk } from "@/lib/game/perk";
import { Board } from "@/lib/game/board";

export type BattleResult = "undefined" | "WIN" | "DRAW" | "LOSS";

export type BattleSimulationResult = {
  result: BattleResult;
  steps: BattleStep[];
};

type BattleAbility = { fn: (ctx: BattleAbilityContext) => AbilityResponse };

// A summon request, plus the teams of the pet that asked for it.
type QueuedSummon = SummonRequest & {
  team: ApiBoard;
  enemyTeam: ApiBoard;
};

function compactTeam(team: (PetData | null)[]): PetData[] {
  return compactApiBoard(team).map(clonePetInstance);
}

export function simulateBattle(
  playerTeam: (PetData | null)[],
  opponentTeam: (PetData | null)[],
  petRegistry?: Record<string, StaticPet>
): BattleSimulationResult {
  return new Battle(playerTeam, opponentTeam, petRegistry).result;
}

enum Team {
  PLAYER,
  ENEMY,
}

export type LocatedPet = {
  pet: PetInstance;
  team: Team;
  index: number;
};

export class Battle {
  private readonly playerTeam: Board;
  private readonly opponentTeam: Board;
  private readonly petRegistry: Record<string, StaticPet> = PET_REGISTRY;

  result: BattleSimulationResult = { result: "undefined", steps: [] };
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
    if (LOGGING >= LOG_LEVEL.STANDARD) this.logBoard("> Before Battle");
    this.recordBattleStep("Battle start");

    this.fireForAll(Trigger.start_of_battle);
    this.fireAllStoredTriggers();
    this.resolveFaint();

    this.updateResult();

    while (this.result.result === "undefined") {
      this.totalRounds++;
      if (LOGGING >= LOG_LEVEL.STANDARD)
        this.logBoard(`> Round ${this.totalRounds}`);

      const playerFront = this.playerTeam.front()[0];
      const enemyFront = this.opponentTeam.front()[0];

      this.fireBothFront(Trigger.before_attack);
      const description = `${playerFront.toString()} attacks ${enemyFront.toString()}.`;
      if (LOGGING >= LOG_LEVEL.STANDARD) console.log(description);
      const { dmgToPlayer, dmgToOpponent } = playerFront.attack(enemyFront);

      this.fireBothFront(Trigger.after_attack);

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

    this.fireStoredTriggers(Trigger.faint);

    this.playerTeam.clearFaintQueue();
    this.opponentTeam.clearFaintQueue();
  }

  private fireBothFront(trigger: Trigger) {
    const playerPet = this.playerTeam.front()[0];
    const enemyPet = this.opponentTeam.front()[0];

    const pets: LocatedPet[] = [];
    if (playerPet !== undefined)
      pets.push(this.getLocatedPet(playerPet, Team.PLAYER));
    if (enemyPet !== undefined)
      pets.push(this.getLocatedPet(enemyPet, Team.ENEMY));

    this.fireFor(trigger, pets);
  }

  private fireFor(trigger: Trigger, pets: LocatedPet[]) {
    while (pets.length > 0) {
      pets.sort((a, b) => sortByAttack(a.pet, b.pet));
      const locatedPet = pets.pop();
      if (locatedPet == undefined) break;
      this.fireAt(trigger, locatedPet);
    }
  }

  private fireForAll(trigger: Trigger) {
    const petsWithTrigger: LocatedPet[] = [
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

    this.fireFor(trigger, petsWithTrigger);
  }

  // Fire all stored triggers present on both boards, including triggers generated
  // while resolving existing triggers (ex: Blowfish sniping Blowfish)
  private fireAllStoredTriggers() {
    const triggerOrder: Trigger[] = [Trigger.hurt, Trigger.knock_out];
    let allTriggersResolved = false;

    while (!allTriggersResolved) {
      allTriggersResolved = true;
      for (const trigger of triggerOrder)
        allTriggersResolved = this.fireStoredTriggers(trigger);
    }
  }

  // Returns true if it resolved any triggers, false if not
  private fireStoredTriggers(trigger: Trigger): boolean {
    const petsWithTrigger = [
      ...this.playerTeam
        .getTriggersFor(trigger)
        .map((ref) => this.getLocatedPet(ref.pet, Team.PLAYER)),
      ...this.opponentTeam
        .getTriggersFor(trigger)
        .map((ref) => this.getLocatedPet(ref.pet, Team.ENEMY)),
    ];

    if (LOGGING >= LOG_LEVEL.VERBOSE && petsWithTrigger.length > 0) {
      console.log(
        `Firing ${Trigger[trigger]} for:\t${petsWithTrigger.map((p) => p.pet.toString()).join(",\t")}`
      );
    }

    this.fireFor(trigger, petsWithTrigger);
    return petsWithTrigger.length == 0;
  }

  private fireAt(trigger: Trigger, locatedPet: LocatedPet) {
    this.firePetAbility(trigger, locatedPet);
    this.firePerkAbility(trigger, locatedPet);
    this.attemptTigerRetrigger(trigger, locatedPet);
  }

  private firePetAbility(
    trigger: Trigger,
    locatedPet: LocatedPet,
    override?: number
  ) {
    const pet = locatedPet.pet;
    if (pet == null) return;

    if (!pet.hasAbility(trigger)) return;

    const ctx = this.getContext(locatedPet);
    if (override) ctx.level = override;
    const ability = pet.getAbilities().get(trigger) as BattleAbility;
    const msg = ability.fn(ctx);

    if (LOGGING >= LOG_LEVEL.VERBOSE) {
      console.log("-- AbilityResponse");
      console.log(`Targets: ${msg.target.map((p) => p.toString()).join(", ")}`);
      console.log(`Change: ${msg.change}\n`);
    }
  }

  private attemptTigerRetrigger(trigger: Trigger, locatedPet: LocatedPet) {
    const board =
      locatedPet.team == Team.PLAYER ? this.playerTeam : this.opponentTeam;
    if (locatedPet.pet == null) return;
    const petBehind = board.behind(locatedPet.pet.getId());
    if (petBehind == null) return;
    if (petBehind.getType() !== "Tiger") return;

    this.firePetAbility(trigger, locatedPet, petBehind.getLevel());
  }

  private firePerkAbility(trigger: Trigger, locatedPet: LocatedPet) {
    const pet = locatedPet.pet;
    if (pet == null) return;

    const perk = pet.getPerk();
    if (!isTriggerPerk(perk)) return;
    if (perk.trigger !== trigger) return;

    triggerEffect(perk, {
      self: pet,
      ctx: this.getContext(locatedPet),
    });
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
  private getContext(locatedPet: LocatedPet) {
    const playerTeam =
      locatedPet.team == Team.PLAYER ? this.playerTeam : this.opponentTeam;
    const enemyTeam = locatedPet.team == Team.PLAYER ? this.opponentTeam : this.playerTeam;
    const self = locatedPet.pet;

    return {
      self,
      selfIndex: locatedPet.index,
      team: playerTeam,
      enemyTeam,
      level: self?.getLevel(),
      summonRequests: [],
      hurtPets: [],
      petRegistry: this.petRegistry,
    } as BattleAbilityContext;
  }

  private logBoard(msg?: string) {
    const playerBoardOutput = this.playerTeam
      .getData()
      .map((p) => (p ? new PetInstance(p).toString() : "null"))
      .join("\t");
    const opponentBoardOutput = this.opponentTeam
      .getData()
      .map((p) => (p ? new PetInstance(p).toString() : "null"))
      .join("\t");
    if (msg) console.log(msg);
    console.log("-- PLAYER BOARD --");
    console.log(playerBoardOutput);
    console.log("-- OPPONENT BOARD --");
    console.log(opponentBoardOutput);
    console.log("\n");
  }

  private getLocatedPet(pet: PetInstance, team: Team): LocatedPet {
    const board = team == Team.PLAYER ? this.playerTeam : this.opponentTeam;
    return {
      pet,
      index: board.getIndexOf(pet.getId()),
      team,
    };
  }
}

function sortByAttack(a: PetInstance, b: PetInstance) {
  return a.getAttack() - b.getAttack();
}