import {
  MAX_PET_EXPERIENCE,
  MAX_PET_LEVEL,
  MAX_TEAM_SIZE,
} from "@/lib/rules";
import {
  AbilityContext,
  ApiBoard,
  BuyResponse,
  PetData,
  ShopState,
  StaticPet,
  Team,
  Trigger,
} from "@/lib/types";
import { prisma } from "@/lib/prisma";
import { PET_REGISTRY } from "@/lib/pets";
import { PetInstance } from "@/lib/pets/pet";
import { isTriggerPerk } from "@/lib/perks/perk";
import { sortAscending } from "@/lib/utils/random";
import { LOG_LEVEL, logFor } from "@/lib/utils/log";
import { fireTrigger } from "@/lib/game/shop-ability";
import { LocatedPet } from "@/lib/pets/locatedPet";

export type ResolvedBoardState = {
  id: string;
  gameId: string;
  turnId: string;
  board: ApiBoard;
  shop: ShopState;
  goldRemaining: number;
  turn: {
    id: string;
    turnNumber: number;
    lives: number;
    trophies: number;
  };
};

export async function getLastBoardState(
  gameId: string
): Promise<ResolvedBoardState | null> {
  const boardState = await prisma.boardState.findFirst({
    where: { gameId },
    orderBy: { createdAt: "desc" },
    include: { turn: true },
  });

  if (!boardState) return null;

  return {
    id: boardState.id,
    gameId: boardState.gameId,
    turnId: boardState.turnId,
    board: boardState.boardState as ApiBoard,
    shop: boardState.shopState as ShopState,
    goldRemaining: boardState.goldRemaining,
    turn: {
      id: boardState.turn.id,
      turnNumber: boardState.turn.turnNumber,
      lives: boardState.turn.lives,
      trophies: boardState.turn.trophies,
    },
  };
}

export type SummonReference = {
  summoned: PetInstance;
  index: number;
  source: PetInstance;
  skipsFriendSummoned?: boolean;
  waitsForSpace?: boolean;
};

export class Board {
  private pets: (PetInstance | null)[];
  private readonly petRegistry = PET_REGISTRY;
  private faintQueue: LocatedPet[] = [];
  private summonQueue: SummonReference[] = [];
  private readonly team: Team;

  static fromPetInstance(pets: PetInstance[], team?: Team): Board {
    const board = new Board([], team);
    board.pets = pets;
    return board;
  }

  constructor(
    pets: (PetData | null)[],
    team?: Team,
    petRegistry?: Record<string, StaticPet>
  ) {
    this.pets = pets.map((petData) =>
      petData ? new PetInstance(petData) : null
    );
    this.team = team ?? Team.PLAYER;
    this.petRegistry = petRegistry ?? this.petRegistry;
  }

  getData = () =>
    this.pets.map((inst) => (inst ? inst.getData() : null)) as ApiBoard;
  clone = () => new Board([...this.getData()]);
  getTeam = () => this.team;
  getPetRegistry = () => this.petRegistry;

  getAbilityFor(trigger: Trigger): LocatedPet[] {
    const output: LocatedPet[] = [];
    this.pets.forEach((pet, index) => {
      if (pet === null) return;
      if (!pet.hasAbility(trigger)) return;
      output.push(new LocatedPet(pet, this.team, index));
    });

    return output;
  }

  // Fetches abilities from both Pets and their Perks that are relevant
  getAnyAbilityFor(trigger: Trigger): LocatedPet[] {
    const output: LocatedPet[] = [];
    this.pets.forEach((pet, index) => {
      if (pet === null) return;
      if (pet.hasAbility(trigger)) {
        output.push(new LocatedPet(pet, this.team, index));
        return;
      }

      const perk = pet.getPerk();
      if (!perk) return;
      if (isTriggerPerk(perk) && perk.trigger == trigger)
        output.push(new LocatedPet(pet, this.team, index));
    });
    return output;
  }

  getEventsFor(trigger: Trigger): LocatedPet[] {
    const output: LocatedPet[] = [];

    // Special case, as these pets should be in the FaintQueue
    if (trigger == Trigger.faint)
      return this.faintQueue.filter((ref) => ref.pet.hasAbility(trigger));

    this.pets
      .filter((p) => p != null)
      .forEach((pet) => {
        while (pet.getLoggedEvents(trigger) > 0) {
          pet.resolveLoggedEventTrigger(trigger);
          output.push(
            new LocatedPet(pet, this.team, this.getIndexOf(pet.getId()))
          );
        }
      });

    return output;
  }

  getLiving = () =>
    this.pets.filter((p) => p != null).filter((p) => p.getHealth() > 0);
  getOther = (pet: PetInstance) =>
    this.getLiving().filter((p) => pet.getId() != p.getId());
  back = (count = 1) => this.getLiving().slice(-count).reverse();
  front = (count = 1) => this.getLiving().slice(0, count);

  get = (idx: number) => this.pets[idx];
  getIndexOf = (id: number) => this.pets.findIndex((p) => p?.getId() == id);

  ahead = (idx: number) =>
    this.pets
      .slice(0, idx)
      .filter((p) => p != null && p.getHealth() > 0)
      .at(-1) ?? null;
  // TODO - Update allHead to use index input rather than ID, due to fainted pets being removed from the board while they resolve
  allAhead = (id: number) => this.getLiving().slice(0, this.getIndexOf(id));
  // Returns the nearest living pet behind the provided index
  behind = (idx: number) =>
    this.pets.slice(idx + 1).filter((p) => p != null && p.getHealth() > 0)[0];
  // TODO - Update allBehind to use index input rather than ID, due to fainted pets being removed from the board while they resolve
  allBehind = (id: number) => this.getLiving().slice(this.getIndexOf(id) + 1);

  march = () => {
    const marchedArray: (PetInstance | null)[] = this.pets.filter(
      (p) => p != null
    );
    while (marchedArray.length > MAX_TEAM_SIZE) marchedArray.push(null);

    if (marchedArray != this.pets)
      logFor(LOG_LEVEL.VERBOSE, "\tAdvancing pets forward");
    this.pets = marchedArray;
  };

  attack = (targetBoard: Board) => {
    const source = this.getLiving()[0];
    const target = targetBoard.getLiving()[0];
    if (source && target) source.attack(target);
  };

  removeFainted() {
    this.pets = this.pets.map((pet) => {
      if (pet == null) return null;
      if (pet.getLoggedEvents(Trigger.faint) == 0) return pet;
      this.faintQueue.push(new LocatedPet(pet, this.team, this.getIndexOf(pet.getId())));
      return null;
    });
  }

  getFaintQueue = () => this.faintQueue;
  clearFaintQueue = () => (this.faintQueue = []);
  pushSummonQueue = (ref: SummonReference) => this.summonQueue.push(ref);
  resolveSummonQueue() {
    for (const ref of this.summonQueue) {
      ref.skipsFriendSummoned = ref.skipsFriendSummoned ?? false;
      ref.waitsForSpace = ref.waitsForSpace ?? false;
    }

    const defaultPriority = this.summonQueue.filter((r) => !r.waitsForSpace);
    const lowPriority = this.summonQueue.filter((r) => r.waitsForSpace);

    this.attemptSummonForAll(defaultPriority);
    const refundFailure = this.attemptSummonForAll(lowPriority);

    for (const ref of refundFailure)
      ref.summoned.refundAbilityActivation(Trigger.faint);

    this.summonQueue = [];

    this.march();
  }

  // Returns any unsuccessful summons
  private attemptSummonForAll(pool: SummonReference[]) {
    while (pool.length > 0) {
      pool.sort((a, b) =>
        sortAscending(a.source.getAttack(), b.source.getAttack())
      );

      const ref = pool.pop();
      if (!ref) break;
      if (!this.attemptSummon(ref)) {
        pool.push(ref);
        break;
      }
    }

    return pool;
  }

  // Returns true on successful summon
  private attemptSummon(ref: SummonReference): boolean {
    if (!this.openSlot(ref.index)) return false;
    this.pets[ref.index] = ref.summoned;
    logFor(
      LOG_LEVEL.STANDARD,
      `\tSummoned ${ref.summoned.toString()} at index ${ref.index}`
    );

    if (!ref.skipsFriendSummoned) ref.summoned.logEvent(Trigger.summoned);
    return true;
  }

  swap(from: number, to: number) {
    if (this.pets[to] === null) {
      this.pets[to] = this.pets[from];
      this.pets[from] = null;
      return;
    }

    const tempPet = this.pets[from];
    this.pets[from] = this.pets[to];
    this.pets[to] = tempPet;
  }

  buy(petData: PetData, i: number): BuyResponse {
    const occupant = this.pets[i];
    const response: BuyResponse = {
      success: false,
      wasSummoned: false,
      levelUpReward: false,
    };

    const newPet = new PetInstance(petData);

    // Attempt to stack the pet
    if (occupant?.getType() === newPet.getType()) {
      const error = this.mergeError(occupant, newPet);
      if (error) {
        response.error = new Error(error);
        return response;
      }
      response.success = true;

      const initialLevel = occupant.getLevel();
      const merged = PetInstance.fromMerge(occupant, newPet);
      this.pets[i] = merged;

      if (merged.getLevel() > initialLevel) response.levelUpReward = true;
      return response;
    }

    // Attempt to summon the pet, either directly or by freeing space
    if (this.openSlot(i)) {
      this.pets[i] = newPet;
      response.success = true;
      response.wasSummoned = true;
    } else {
      response.error = new Error("Board is full");
    }

    return response;
  }

  // Mutates the board and returns if the operation succeeded
  openSlot(target: number): boolean {
    // No-op if slot is open
    if (this.pets[target] == null) return true;

    // Find nearest open slot
    let freePos: number | null = null;
    for (let dist = 1; dist < 5; dist++) {
      const left = target - dist;
      const right = target + dist;
      if (left >= 0 && this.pets[left] == null) {
        freePos = left;
        break;
      }
      if (right <= 4 && this.pets[right] == null) {
        freePos = right;
        break;
      }
    }

    if (freePos === null) return false;

    if (freePos < target) this.leftShift(target, freePos);
    if (freePos > target) this.rightShift(target, freePos);
    return true;
  }

  private leftShift(from: number, to: number) {
    for (let i = to; i < from; i++) this.swap(i, i + 1);
  }

  private rightShift(from: number, to: number) {
    for (let i = to; i > from; i--) this.swap(i, i - 1);
  }

  sell(i: number, ctx?: Partial<AbilityContext>): number {
    const pet = this.pets[i];

    if (pet === null) return 0;
    const sellValue = pet.getSellValue();

    fireTrigger(Trigger.sell, { ...ctx, source: pet, team: this });

    this.pets[i] = null;
    return sellValue;
  }

  // Mutates the board and returns if the operation succeeded
  merge(i: number, j: number) {
    const a = this.pets[i];
    const b = this.pets[j];

    if (a === null || b === null) return false;

    const error = this.mergeError(a, b);
    if (error) throw new Error(error);

    this.pets[i] = null;
    this.pets[j] = PetInstance.fromMerge(a, b);

    return true;
  }

  mergePets(a: PetInstance, b: PetInstance): PetInstance {
    return PetInstance.fromMerge(a, b);
  }

  private mergeError(a: PetInstance, b: PetInstance): string | null {
    if (a === null || b === null) return "Pets must exist";
    if (a.getType() != b.getType())
      return "Pets must be the same type to merge";
    if (a.getXp() >= MAX_PET_EXPERIENCE || b.getXp() >= MAX_PET_EXPERIENCE) {
      return "Pet has reached max experience";
    }
    return null;
  }

  toString() {
    return this.pets.map((p) => (p ? p.toString() : "null")).join("\t");
  }
}

export function getMinimumXpFor(level: number): number {
  if (level >= MAX_PET_LEVEL) return MAX_PET_EXPERIENCE;
  if (level === 2) return 2;
  return 0;
}

export function computeLevel(xp: number): 1 | 2 | 3 {
  if (xp >= MAX_PET_EXPERIENCE) return MAX_PET_LEVEL;
  if (xp >= 2) return 2;
  return 1;
}