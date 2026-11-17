import type { Ability, PetData, StaticPet, Trigger } from "@/lib/types";

export function createAbilityMap(
  ...abilities: Ability[]
): Map<Trigger, Ability> {
  return new Map(abilities.map((ability) => [ability.trigger, ability]));
}

function abilityMatchesTrigger<T extends Trigger>(
  ability: Ability,
  trigger: T
): ability is Extract<Ability, { trigger: T }> {
  return ability.trigger === trigger;
}

export function getAbility<T extends Trigger>(
  pet: StaticPet | undefined,
  trigger: T
): Extract<Ability, { trigger: T }> | undefined {
  const ability = pet?.abilities.get(trigger);
  if (!ability || !abilityMatchesTrigger(ability, trigger)) return undefined;
  return ability;
}

export function getTriggerCount(pet: PetData, trigger: Trigger): number {
  return pet.abilityActivationsThisTurn?.[trigger] ?? 0;
}
