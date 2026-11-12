import {
  EMPTY_ABILITY_RESPONSE,
  PetData,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Giraffe: Readonly<StaticPet> = {
  name: "Giraffe",
  sprite: "/sap/Giraffe.webp",
  tier: 3,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    fn: (ctx) => {
      const friends = ctx.board
        .slice(0, ctx.selfIndex)
        .filter((pet): pet is PetData => pet !== null && pet.health > 0)
        .slice(-3);
      if (friends.length === 0) return EMPTY_ABILITY_RESPONSE;

      friends.forEach(pet => {
        pet.health += 1;
        pet.attack += 1;
      });

      return {
        target: friends,
        change: 'gave +1/+1',
      }
    },
  }),
  description: (level: number) =>
    `Start of turn: Give the nearest ${level} ${level > 1 ? "friends" : "friend"} ahead +1 attack and +1 health.`,
};