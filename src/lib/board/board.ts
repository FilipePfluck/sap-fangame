import { MAX_PET_EXPERIENCE, MAX_PET_LEVEL, MAX_TEAM_SIZE } from "@/lib/rules";
import {
  AbilityContext,
  ApiBoard,
  FoodType,
  PetData,
  ShopState,
  StaticPet,
  Team,
  Trigger,
} from "@/lib/types";
import { PET_REGISTRY } from "@/lib/pets";
import { PetInstance } from "@/lib/pets/pet";
import { orderByAttack, pickN } from "@/lib/utils/random";
import { LOG_LEVEL, logFor } from "@/lib/utils/log";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";
import { givesXP, isFoodTargeted } from "@/lib/foods/food";
import { ProcessChange } from "../pets/ability";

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

export enum SummonPriority {
  HIGH,
  STANDARD,
  PERK,
  WAITS,
}

export type SummonReference = {
  summoned: PetInstance;
  index: number;
  source: PetInstance;
  priority?: SummonPriority;
  skipsFriendSummoned?: boolean;
  waitsForSpace?: boolean;
};


type SellReturn = {
  changes: ProcessChange[];
  sellValue: number;
}

export class Board {
  private pets: (PetInstance | null)[];
  private readonly petRegistry = PET_REGISTRY;
  private sellQueue: LocatedPet[] = [];
  private faintQueue: LocatedPet[] = [];
  private summonQueue: SummonReference[] = [];
  private readonly team: Team;

  static fromPetInstance(pets: (PetInstance | null)[], team?: Team): Board {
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
  clone = () =>
    Board.fromPetInstance(this.pets.map((pet) => (pet ? pet.clone() : null)));
  getTeam = () => this.team;
  getPetRegistry = () => this.petRegistry;

  getAbilityFor(trigger: Trigger): LocatedPet[] {
    return this.getLocated().filter(
      (located) => located != null && located.pet.hasAbility(trigger)
    );
  }

  getPerkAbilityFor(trigger: Trigger): LocatedPet[] {
    return this.getLocated().filter(
      (located) => located != null && located.pet.perkHasAbility(trigger)
    );
  }

  getEventsFor(trigger: Trigger): LocatedPet[] {
    const output: LocatedPet[] = [];

    this.pets
      .filter((p) => p != null)
      .forEach((pet) => {
        while (pet.getLoggedEvents(trigger) > 0) {
          pet.resolveLoggedEventTrigger(trigger);
          const locatedPet = LocatedPet.fromIndex(
            this,
            this.getIndexOf(pet.getId())
          );
          output.push(locatedPet);
        }
      });

    this.faintQueue.forEach((ref) => {
      while (ref.pet.getLoggedEvents(trigger) > 0) {
        ref.pet.resolveLoggedEventTrigger(trigger);
        output.push(ref);
      }
    });

    this.sellQueue.forEach((ref) => {
      while (ref.pet.getLoggedEvents(trigger) > 0) {
        ref.pet.resolveLoggedEventTrigger(trigger);
        output.push(ref);
      }
    });

    if (trigger == Trigger.faint) {
      for (const entry of output) {
        this.faintQueue.push(entry);
        this.pets[entry.index] = null;
      }
    }

    return output;
  }

  getLiving = () =>
    this.pets
      .filter((p) => p != null)
      .filter((p) => p.getLoggedEvents(Trigger.faint) == 0);

  // Fetches all LocatedPets present on the board, including currently fainting
  getLocated = () =>
    this.pets
      .filter((p) => p != null)
      .map((p) => LocatedPet.fromId(this, p.getId()));

  // Gets N randomly selected living LocatedPets
  getNLocated = (n: number, options?: { skipMaxXp: boolean }) =>
    pickN(
      this.getLiving().filter((p) =>
        options?.skipMaxXp ? p.getLevel() != 3 : p
      ),
      n
    ).map((p) => LocatedPet.fromId(this, p.getId()));

  getOther = (pet: PetInstance) =>
    this.getLiving().filter((p) => pet.getId() != p.getId());

  back = (count = 1) => this.getLiving().slice(-count).reverse();
  front = (count = 1) => this.getLiving().slice(0, count);

  get = (idx: number) => this.pets[idx];
  getIndexOf = (id: number) => this.pets.findIndex((p) => p?.getId() == id);

  ahead(idx: number) {
    const output = this.allAhead(idx).at(-1);
    return output ? [output] : [];
  }
  allAhead = (idx: number) =>
    this.pets
      .slice(0, idx)
      .filter((p) => p != null)
      .filter((p) => p.getLoggedEvents(Trigger.faint) == 0);
  behind(idx: number): PetInstance[] {
    const output = this.allBehind(idx)[0];
    return output ? [output] : [];
  }
  allBehind = (idx: number) =>
    this.pets
      .slice(idx + 1)
      .filter((p) => p != null)
      .filter((p) => p.getLoggedEvents(Trigger.faint) == 0);

  march = () => {
    const marchedArray: (PetInstance | null)[] = this.pets.filter(
      (p) => p != null
    );
    while (marchedArray.length < MAX_TEAM_SIZE) marchedArray.push(null);

    if (marchedArray != this.pets)
      logFor(
        LOG_LEVEL.VERBOSE,
        `\tAdvancing pets forward:\t${this.toString()}`
      );
    this.pets = marchedArray;
  };

  attack = (targetBoard: Board) => {
    const source = this.getLiving()[0];
    const target = targetBoard.getLiving()[0];
    if (source && target) source.attack(target);
  };

  getSellQueue = () => this.sellQueue;
  getFaintQueue = () => this.faintQueue;
  clearFaintQueue = () => (this.faintQueue = []);
  pushSummonQueue = (ref: SummonReference) => this.summonQueue.push(ref);
  // Resolves any pending summons, and returns true if anything was summoned, false if not
  resolveSummonQueue(): boolean {
    for (const ref of this.summonQueue) {
      ref.skipsFriendSummoned = ref.skipsFriendSummoned ?? false;
      ref.waitsForSpace = ref.waitsForSpace ?? false;
      ref.priority = ref.priority ?? SummonPriority.STANDARD;
      if (ref.waitsForSpace) ref.priority = SummonPriority.WAITS;
    }

    // TODO - Move queue to being "assembled" and saved in priority instead to allow "peeking" at the top of the stack (to resolve properly by attack order)
    const priorityOrder = [
      SummonPriority.HIGH,
      SummonPriority.STANDARD,
      SummonPriority.PERK,
      SummonPriority.WAITS,
    ];
    const flung: SummonReference[] = [];
    let boardChanged = false;
    for (const priority of priorityOrder) {
      const queue = this.summonQueue.filter((r) => r.priority == priority);
      const failures = this.attemptSummonForAll(queue);
      if (failures.length != queue.length) boardChanged = true;
      for (const failure of failures) {
        if (failure.waitsForSpace)
          failure.source.refundAbilityActivation(Trigger.faint);
        else flung.push(failure);
      }
    }
    this.summonQueue = [];

    if (flung.length > 0)
      logFor(
        LOG_LEVEL.STANDARD,
        `\tFlung ${flung.map((r) => r.summoned.toString()).join(", ")}`
      );
    return boardChanged;
  }
  hasSummons = () => this.summonQueue.length > 0;

  // Returns any unsuccessful summons
  private attemptSummonForAll(pool: SummonReference[]) {
    while (pool.length > 0) {
      pool = orderByAttack(pool, (ref) => ref.source.getAttack());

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

  canMergePet(pet: StaticPet): boolean {
    const bought = PetInstance.fromType(pet);
    return this.pets.some((p) => p != null && PetInstance.getMergeError(p, bought) === "");
  }

  buy(petData: PetData, i: number): PetInstance {
    const occupant = this.pets[i];
    const newPet = new PetInstance(petData);

    // Attempt to stack the pet
    if (occupant?.getType() === newPet.getType()) {
      this.pets[i] = PetInstance.fromMerge(occupant, newPet);
      this.pets[i].logEvent(Trigger.pet_buy);
      return this.pets[i];
    }

    // Attempt to summon the pet, either directly or by freeing space
    if (this.openSlot(i)) {
      this.pets[i] = newPet;
      newPet.logEvent(Trigger.summoned);
      newPet.logEvent(Trigger.pet_buy);
      return newPet;
    } else throw new Error("Board is full");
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

  sell(i: number, ctx: Partial<AbilityContext>): SellReturn {
    try {
      const locatedPet = LocatedPet.fromIndex(this, i);
      const sellValue = locatedPet.pet.getSellValue();
      this.sellQueue.push(locatedPet);
      this.pets[i] = null;

      const eventHandler = new EventHandler(this, ctx);
      eventHandler.activateFor(Trigger.sell, [locatedPet]);

      this.sellQueue = [];
      return { changes: eventHandler.changes, sellValue };
    } catch {
      return { changes: [], sellValue: 0 };
    }
  }

  // Mutates the board and returns if the operation succeeded
  merge(from: number, to: number) {
    if (this.pets[from] == null) throw new Error("Source pet does not exist");
    if (this.pets[to] == null) throw new Error("Target pet does not exist");
    if (from == to) throw new Error("Tried to merge a pet with itself");

    const a = this.pets[from];
    const b = this.pets[to];

    if (a === null || b === null) return false;

    this.pets[from] = null;
    this.pets[to] = PetInstance.fromMerge(a, b);

    return true;
  }

  canFeed(food: FoodType, index?: number): boolean {
    if (isFoodTargeted(food)) {
      const target = index == undefined ? null : this.get(index);
      if (!target) throw new Error("Select a pet to feed");
      if (target.isMaxXp() && givesXP(food))
        throw new Error("Pet has reached max experience");
    }
    if (this.getLiving().length == 0) throw new Error("No pets to feed");

    return true;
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