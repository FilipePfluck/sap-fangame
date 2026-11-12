import { EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Camel: Readonly<StaticPet> = {
  name: "Camel",
  sprite: "/sap/Camel.webp",
  tier: 3,
  baseAttack: 3,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    fn: (ctx) => {
      const friend = ctx.team
        .slice(ctx.selfIndex + 1)
        .find((pet) => pet && pet.health > 0);

      if (!friend) return EMPTY_ABILITY_RESPONSE;
      friend.attack += ctx.level;
      friend.health += 2 * ctx.level;

      return {
        target: [friend],
        change: `gave +${ctx.level}/${ctx.level * 2}`,
      }
    },
  }),
  description: (level: number) =>
    `Hurt: Give the nearest friend behind +${level} attack and +${2 * level} health.`,
};