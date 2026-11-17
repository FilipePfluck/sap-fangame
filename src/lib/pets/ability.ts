import type { Ability, PetData, StaticPet, Trigger } from "@/lib/types";

export function createAbilityMap(
  ...abilities: Ability[]
): Map<Trigger, Ability> {
  return new Map(abilities.map((ability) => [ability.trigger, ability]));
}

function abilityMatchesTrigger(
  ability: Ability,
  trigger: Trigger
): boolean {
  return ability.trigger === trigger;
}

export function getAbility(
  pet: StaticPet | undefined,
  trigger: Trigger
): Ability | undefined {
  const ability = pet?.abilities.get(trigger);
  if (!ability || !abilityMatchesTrigger(ability, trigger)) return undefined;
  return ability;
}

export function getTriggerCount(pet: PetData, trigger: Trigger): number {
  return pet.abilityActivationsThisTurn?.[trigger] ?? 0;
}
