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
import { dealDirectDamage } from "@/lib/utils/combat";
import { compactApiBoard } from "@/lib/game/merge";
import { PetInstance } from "@/lib/game/pet";
import { triggerEffect } from "@/lib/perks/trigger-functions";
import { PET_REGISTRY } from "@/lib/pets";
import { LOG_LEVEL, LOGGING, MAX_ROUNDS } from "@/lib/game/rules";
import { isOffensivePerk, isTriggerPerk } from "@/lib/game/perk";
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

type LocatedPet = {
  pet: PetInstance,
  team: Team,
  index: number,
};

export class Battle {
  private playerTeam: (PetData | null)[];
  private opponentTeam: (PetData | null)[];
  private readonly petRegistry: Record<string, StaticPet> = PET_REGISTRY;

  result: BattleSimulationResult = { result: "undefined", steps: [] };
  totalRounds: number = 0;

  constructor(
    playerTeam: ApiBoard,
    opponentTeam: ApiBoard,
    petRegistry?: Record<string, StaticPet>
  ) {
    this.petRegistry = petRegistry ?? this.petRegistry;
    this.playerTeam = playerTeam;
    this.opponentTeam = opponentTeam;

    this.simulate();
  }

  private simulate() {
    const attacker: PetData[] = compactTeam(this.playerTeam);
    const defender: PetData[] = compactTeam(this.opponentTeam);

    this.result.steps.push({
      attackerTeam: attacker.map(clonePetInstance),
      defenderTeam: defender.map(clonePetInstance),
      description: "Battle start",
    });

    // Start-of-battle abilities fire across both teams, highest attack first
    this.fireForAll(Trigger.start_of_battle);
    // TODO - Reimplement processing faints / hurt

    this.playerTeam = attacker;
    this.opponentTeam = defender;

    this.updateResult(this.playerTeam, this.opponentTeam);

    while (this.result.result === "undefined") {
      this.totalRounds++;

      const atkFront = attacker[0];
      const defFront = defender[0];

      this.fireBothFront(Trigger.before_attack);

      const description = `${atkFront.type} (${atkFront.attack}/${atkFront.health}) attacks ${defFront.type} (${defFront.attack}/${defFront.health})`;

      const defenderHealthBefore = defFront.health;
      const attackerHealthBefore = atkFront.health;
      const dmgToDefender = dealDirectDamage(atkFront, defFront);
      const dmgToAttacker = dealDirectDamage(defFront, atkFront);

      // Peanut only affects normal front-line attacks, not ability damage: any
      // hit dealing damage post-mitigation is lethal (a full Melon block
      // doesn't count as a hit).
      if (
        isOffensivePerk(atkFront.perk) &&
        atkFront.perk.instantKill &&
        dmgToDefender > 0
      ) {
        defFront.health = Math.min(defFront.health, 0);
      }

      if (
        isOffensivePerk(defFront.perk) &&
        defFront.perk.instantKill &&
        dmgToAttacker > 0
      ) {
        atkFront.health = Math.min(atkFront.health, 0);
      }

      this.fireBothFront(Trigger.after_attack);

      // TODO - Reimplement friend ahead attacks

      const hurtPets: LocatedPet[] = [];
      if (atkFront.health < attackerHealthBefore)
        hurtPets.push({
          pet: new PetInstance(atkFront),
          team: Team.PLAYER,
          index: 1,
        });
      if (defFront.health < defenderHealthBefore)
        hurtPets.push({
          pet: new PetInstance(defFront),
          team: Team.ENEMY,
          index: 1,
        });
      this.fireFor(Trigger.hurt, hurtPets);

      const defenderDied = defFront.health <= 0;
      const attackerDied = atkFront.health <= 0;

      // TODO - Reimplement removing fainted pets

      const gotAKO: LocatedPet[] = [];
      if (attackerDied)
        gotAKO.push({
          pet: new PetInstance(defFront),
          team: Team.ENEMY,
          index: 1,
        });
      if (defenderDied)
        gotAKO.push({
          pet: new PetInstance(atkFront),
          team: Team.PLAYER,
          index: 1,
        });
      this.fireFor(Trigger.hurt, gotAKO);

      this.result.steps.push({
        attackerTeam: attacker.map(clonePetInstance),
        defenderTeam: defender.map(clonePetInstance),
        description,
      });

      this.updateResult();
    }
  }

  private fireBothFront(trigger: Trigger) {
    const pIdx = this.playerTeam.findIndex((p) => p != null);
    const eIdx = this.opponentTeam.findIndex((p) => p != null);

    if (pIdx == -1 && eIdx == -1) return;

    if (this.playerTeam[pIdx] == undefined) {
      this.fireAt(trigger, eIdx, Team.ENEMY);
      return;
    }

    if (this.opponentTeam[eIdx] == undefined) {
      this.fireAt(trigger, pIdx, Team.PLAYER);
      return;
    }

    if (this.playerTeam[pIdx].attack > this.opponentTeam[eIdx].attack) {
      this.fireAt(trigger, pIdx, Team.PLAYER);
      this.fireAt(trigger, eIdx, Team.ENEMY);
    } else {
      this.fireAt(trigger, eIdx, Team.ENEMY);
      this.fireAt(trigger, pIdx, Team.PLAYER);
    }
  }

  private fireFor(trigger: Trigger, pets: LocatedPet[]) {
    while (pets.length > 0) {
      pets.sort((a, b) => sortByAttack(a.pet, b.pet));
      const ref = pets.pop();
      if (ref == undefined) break;
      this.fireAt(trigger, ref.index, ref.team);
    }
  }

  private fireForAll(trigger: Trigger) {
    const attackerBoard = new Board(this.playerTeam, this.petRegistry);
    const defenderBoard = new Board(this.opponentTeam, this.petRegistry);

    const petsWithTrigger: LocatedPet[] = [
      ...attackerBoard
        .getTrigger(trigger)
        .map((ref) =>
          Object({ pet: ref.pet, index: ref.index, team: Team.PLAYER })
        ),
      ...defenderBoard
        .getTrigger(trigger)
        .map((ref) =>
          Object({ pet: ref.pet, index: ref.index, team: Team.ENEMY })
        ),
    ];

    if (LOGGING == LOG_LEVEL.VERBOSE)
      this.logBoard(`Before ${Trigger[trigger]}`);

    while (petsWithTrigger.length > 0) {
      petsWithTrigger.sort((a, b) => sortByAttack(a.pet, b.pet));
      const ref = petsWithTrigger.pop();
      if (ref == undefined) break;
      this.fireAt(trigger, ref.index, ref.team);
    }

    if (LOGGING == LOG_LEVEL.VERBOSE)
      this.logBoard(`After ${Trigger[trigger]}`);
  }

  private fireAt(trigger: Trigger, index: number, team: Team) {
    this.firePetAbility(trigger, index, team);
    this.firePerkAbility(trigger, index, team);
  }

  private firePetAbility(trigger: Trigger, index: number, team: Team, levelOverride?: number) {
    const board = team == Team.PLAYER ? this.playerTeam : this.opponentTeam;
    const pet = board[index];
    if (pet === null) return;

    const petInstance = new PetInstance(pet);
    if (!petInstance.hasTrigger(trigger)) return;

    const ctx = this.getContext(index, team);
    const ability = petInstance.getAbilities().get(trigger) as BattleAbility;
    const msg = ability.fn(ctx);
    console.log(msg);

    // Looked up again, since the ability may have moved `pet` (e.g. Whale
    // swallowing the friend ahead).
    // TODO - Triggers should search on pet IDs, rather than on indexOf for consistency
    const currentIndex = board.indexOf(pet);
    const tiger = currentIndex >= 0 ? board[currentIndex + 1] : undefined;
    if (levelOverride === undefined && tiger?.type === "Tiger")
      this.firePetAbility(trigger, index, team, tiger.level);
  }

  private firePerkAbility(trigger: Trigger, index: number, team: Team) {
    const board = team == Team.PLAYER ? this.playerTeam : this.opponentTeam;
    const pet = board[index];
    if (pet === null) return;

    const petInstance = new PetInstance(pet);
    const perk = petInstance.getPerk();
    if (!isTriggerPerk(perk)) return;
    if (perk.trigger !== trigger) return;

    triggerEffect(perk, { self: pet, ctx: this.getContext(index, team) });
  }

  private updateResult(
    attackerTeam?: (PetData | null)[],
    defenderTeam?: (PetData | null)[]
  ): void {
    attackerTeam =
      attackerTeam ?? this.result.steps[this.totalRounds].attackerTeam;
    defenderTeam =
      defenderTeam ?? this.result.steps[this.totalRounds].defenderTeam;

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
  private getContext(index: number, team: Team) {
    const petTeam = team == Team.PLAYER ? this.playerTeam : this.opponentTeam;
    const otherTeam = team == Team.PLAYER ? this.opponentTeam : this.playerTeam;
    const self = petTeam[index];

    return {
      self,
      selfIndex: index,
      team: petTeam,
      enemyTeam: otherTeam,
      level: self?.level,
      summonRequests: [],
      hurtPets: [],
      petRegistry: this.petRegistry,
    } as BattleAbilityContext;
  }

  private logBoard(msg?: string) {
    const playerBoardOutput = this.playerTeam
      .map((p) => (p ? new PetInstance(p).toString() : "null"))
      .join("\t");
    const opponentBoardOutput = this.opponentTeam
      .map((p) => (p ? new PetInstance(p).toString() : "null"))
      .join("\t");
    if (msg) console.log(msg);
    console.log("-- PLAYER BOARD --");
    console.log(playerBoardOutput);
    console.log("-- OPPONENT BOARD --");
    console.log(opponentBoardOutput);
  }
}

function sortByAttack(a: PetInstance, b: PetInstance) {
  return a.getAttack() - b.getAttack();
}