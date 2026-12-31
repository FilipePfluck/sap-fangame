import type { LimitPeriod, PetData } from "@/lib/types";
import { computeLevel } from "@/lib/board/board";
import { PET_REGISTRY, getPetTooltipText } from "@/lib/pets";

export enum AbilityStatusKind {
  Limit,
  Counter,
}

// Where a pet's limited or counting ability stands.
export type AbilityStatus =
  | Readonly<{ kind: AbilityStatusKind.Limit; left: number; limit: number; per: LimitPeriod }>
  | Readonly<{ kind: AbilityStatusKind.Counter; current: number; required: number }>;

// Null for pets whose abilities have neither a limit nor a counter.
export function getAbilityStatus(pet: PetData): AbilityStatus | null {
  for (const { trigger, limit, counter } of PET_REGISTRY[pet.type]?.abilities.values() ?? []) {
    // Pets in games saved before uses were counted have no counts.
    const activations = pet.abilityActivationsThisTurn?.[trigger] ?? 0;
    if (limit) {
      const uses = typeof limit.uses === "function" ? limit.uses(computeLevel(pet.xp)) : limit.uses;
      // Attempts past the limit are counted too.
      return { kind: AbilityStatusKind.Limit, left: Math.max(0, uses - activations), limit: uses, per: limit.per };
    }
    if (counter) return { kind: AbilityStatusKind.Counter, current: activations % counter, required: counter };
  }
  return null;
}

export function describeAbilityStatus(status: AbilityStatus): string {
  return status.kind === AbilityStatusKind.Limit
    ? `Uses left: ${status.left}/${status.limit} per ${status.per}.`
    : `Progress: ${status.current}/${status.required}.`;
}

// The tooltip of a pet on a team: its description, then where its ability stands.
export function getTeamPetTooltipText(pet: PetData): string {
  const text = getPetTooltipText(PET_REGISTRY[pet.type], computeLevel(pet.xp));
  const status = getAbilityStatus(pet);
  return text && status ? `${text}\n${describeAbilityStatus(status)}` : text;
}
