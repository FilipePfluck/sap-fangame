import { EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";

export const Seal: Readonly<StaticPet> = {
  name: "Seal",
  sprite: "/sap/Seal.webp",
  tier: 5,
  baseAttack: 3,
  baseHealth: 8,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.friend_ate_food,
    fn: (ctx) => {
      if (ctx.self !== ctx.fedPet) return EMPTY_ABILITY_RESPONSE;

      const friends = ctx.friends.filter(
        (pet) => pet !== ctx.self && pet.health > 0
      );
      const targets = pickN(friends, 3);
      for (const friend of targets) friend.attack += ctx.level;
      
      return {
        target: targets,
        change: `gave +${ctx.level} attack`,
      }
    },
  }),
  description: (level: number) =>
    `Eats food: Give three random friends +${level} attack.`,
};