import type { PetData } from "@/lib/types";
import { computeLevel } from "@/lib/board/board";
import { PET_REGISTRY, getPetTooltipText } from "@/lib/pets";

// Where a pet's limited or counting ability stands: `short` for its card,
// `description` for its tooltip.
export type AbilityStatus = Readonly<{ isCounter: boolean; short: string; description: string }>;

// Null for pets whose abilities have neither a limit nor a counter.
export function getAbilityStatus(pet: PetData): AbilityStatus | null {
  for (const { trigger, limit, counter } of PET_REGISTRY[pet.type]?.abilities.values() ?? []) {
    // Pets in games saved before activations were counted have none.
    const activations = pet.abilityActivationsThisTurn?.[trigger] ?? 0;
    if (limit) {
      const uses = typeof limit.uses === "function" ? limit.uses(computeLevel(pet.xp)) : limit.uses;
      // Attempts past the limit are counted too.
      const left = Math.max(0, uses - activations);
      return { isCounter: false, short: `${left}`, description: `Uses left: ${left}/${uses} per ${limit.per}.` };
    }
    if (counter) {
      const progress = `${activations % counter}/${counter}`;
      return { isCounter: true, short: progress, description: `Progress: ${progress}.` };
    }
  }
  return null;
}

// The tooltip of a pet on a team: its description, then where its ability stands.
export function getTeamPetTooltipText(pet: PetData): string {
  const text = getPetTooltipText(PET_REGISTRY[pet.type], computeLevel(pet.xp));
  const status = getAbilityStatus(pet);
  return text && status ? `${text}\n${status.description}` : text;
}
