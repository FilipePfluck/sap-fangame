import { getSellValue } from "@/lib/game/costs";
import { MAX_PET_EXPERIENCE, MAX_PET_LEVEL } from "@/lib/game/rules";
import {
  ApiBoard,
  BuyResponse,
  PetData,
  ShopState,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { prisma } from "@/lib/prisma";
import { PET_REGISTRY } from "@/lib/pets";
import { PetInstance } from "@/lib/game/pet";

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

export type PetReference = {
  pet: PetInstance,
  index: number,
}

export class Board {
  // TODO Convert to storing PetInstance and make this private
  pets: ApiBoard;
  private petRegistry = PET_REGISTRY

  constructor(pets: (PetData | null)[], petRegistry?: Record<string, StaticPet>) {
    this.pets = pets;
    this.petRegistry = petRegistry ?? this.petRegistry;
  }
  
  getTrigger(trigger: Trigger): PetReference[] {
    const output: PetReference[] = [];
    this.pets.forEach((petData, index) => {
      if (petData === null) return
      const pet = new PetInstance(petData, this.petRegistry);
      if (!pet.hasTrigger(trigger)) return;
      output.push({ pet, index })
    });

    return output;
  }

  clone(): Board {
    return new Board(this.pets.map((p) => (p ? { ...p } : null)), this.petRegistry);
  }

  // The `count` back-most living pets, in board order.
  back(count = 1): PetData[] {
    const living = this.pets.filter(
      (pet): pet is PetData => pet !== null && pet.health > 0
    );
    return living.slice(Math.max(0, living.length - count));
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

  buy(newPet: PetData, i: number): BuyResponse {
    const occupant = this.pets[i];
    const response: BuyResponse = {
      success: false,
      wasSummoned: false,
      levelUpReward: false,
    };

    // Attempt to stack the pet
    if (occupant?.type === newPet.type) {
      const error = this.mergeError(occupant, newPet);
      if (error) {
        response.error = new Error(error);
        return response;
      }
      response.success = true;

      const initialLevel = occupant.level;
      const merged = this.mergePets(occupant, newPet);
      this.pets[i] = merged;

      if (merged.level > initialLevel) response.levelUpReward = true;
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

  leftShift(from: number, to: number) {
    for (let i = to; i < from; i++) this.swap(i, i + 1);
  }

  rightShift(from: number, to: number) {
    for (let i = to; i > from; i--) this.swap(i, i - 1);
  }

  // Mutates the board and returns if the operation succeeded
  openSlot(target: number): boolean {
    // No-op if slot is open
    if (this.pets[target] === null) return true;

    // Find nearest open slot
    let freePos: number | null = null;
    for (let dist = 1; dist < 5; dist++) {
      const left = target - dist;
      const right = target + dist;
      if (left >= 0 && this.pets[left] === null) {
        freePos = left;
        break;
      }
      if (right <= 4 && this.pets[right] === null) {
        freePos = right;
        break;
      }
    }

    if (freePos === null) return false;

    if (freePos < target) this.leftShift(target, freePos);
    if (freePos > target) this.rightShift(target, freePos);
    return true;
  }

  sell(i: number): number {
    const pet = this.pets[i];

    if (pet === null) return 0;
    const sellValue = getSellValue(pet);
    this.pets[i] = null;
    return sellValue;
  }

  // Mutates the board and returns if the operation succeeded
  merge(i: number, j: number) {
    const a = this.pets[i]!;
    const b = this.pets[j]!;

    if (a === null || b === null) return false;

    const error = this.mergeError(a, b);
    if (error) throw new Error(error);

    this.pets[i] = null;
    this.pets[j] = this.mergePets(a, b);

    return true;
  }

  mergePets(a: PetData, b: PetData): PetData {
    // TODO: Update pets to have a reasonable method of handling stat changes
    // The "true" stat value should not be hidden behind visible stat - temp stat
    const mergedAttack =
      Math.max(a.attack - (a.tempAttack ?? 0), b.attack - (b.tempAttack ?? 0)) +
      1;
    const mergedHealth =
      Math.max(a.health - (a.tempHealth ?? 0), b.health - (b.tempHealth ?? 0)) +
      1;

    const mergedTempAttack = Math.max(a.tempAttack ?? 0, b.tempAttack ?? 0);
    const mergedTempHealth = Math.max(a.tempHealth ?? 0, b.tempHealth ?? 0);

    const mergedXp = this.mergedXp(a, b);

    return {
      type: a.type,
      attack: mergedAttack,
      health: mergedHealth,
      perk: a.perk ?? b.perk,
      xp: mergedXp,
      level: computeLevel(mergedXp),
      tempAttack: mergedTempAttack,
      tempHealth: mergedTempHealth,
    };
  }

  mergedXp(a: PetData, b: PetData): number {
    return Math.min(MAX_PET_EXPERIENCE, a.xp + b.xp + 1);
  }

  mergeError(a: PetData, b: PetData): string | null {
    if (a === null || b === null) return "Pets must exist";
    if (a.type !== b.type) return "Pets must be the same type to merge";
    if (a.xp >= MAX_PET_EXPERIENCE || b.xp >= MAX_PET_EXPERIENCE) {
      return "Pet has reached max experience";
    }
    return null;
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