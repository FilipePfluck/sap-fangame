import type { ApiBoard, PetData } from "@/lib/types";
import { MAX_PET_EXPERIENCE, MAX_PET_LEVEL } from "@/lib/rules";
import { computeLevel } from "@/lib/board/board";
import { PetInstance } from "@/lib/pets/pet";

export function compactApiBoard(board: ApiBoard): PetData[] {
  return board.filter((p) => p !== null);
}

function mergedXp(a: PetData, b: PetData): number {
  return Math.min(MAX_PET_EXPERIENCE, a.xp + b.xp + 1);
}

// A level-up reward is earned whenever merging raises the pet above both
// parents' levels — except merging two level-2 pets (reaching level 3).
export function levelUpRewardEarned(a: PetData, b: PetData): boolean {
  const mergedLevel = computeLevel(mergedXp(a, b));
  if (mergedLevel <= Math.max(a.level, b.level)) return false;
  return !(a.level === 2 && b.level === 2);
}

// TODO - Deprecate
export function mergeError(a: PetInstance, b: PetInstance): string | null {
  if (a.getType() !== b.getType()) return "Pets must be the same type to merge";
  if (a.getLevel() == MAX_PET_LEVEL || b.getLevel() == MAX_PET_LEVEL) {
    return "Pet has reached max experience";
  }
  return null;
}

// TODO - Deprecate
export function mergePets(a: PetData, b: PetData): PetData {
  const error = mergeError(a, b);
  if (error) throw new Error(error);
  const newXp = mergedXp(a, b);
  // Temp stats ride along with whichever pet supplied the higher stat.
  const attackSource = a.attack >= b.attack ? a : b;
  const healthSource = a.health >= b.health ? a : b;
  const merged: PetData = {
    type: a.type,
    attack: Math.max(a.attack, b.attack) + 1,
    health: Math.max(a.health, b.health) + 1,
    perk: a.perk ?? b.perk,
    xp: newXp,
    level: computeLevel(newXp),
  };
  if (attackSource.tempAttack) merged.tempAttack = attackSource.tempAttack;
  if (healthSource.tempHealth) merged.tempHealth = healthSource.tempHealth;
  return merged;
}
