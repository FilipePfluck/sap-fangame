import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Squirrel: Readonly<StaticPet> = {
  name: "Squirrel",
  sprite: "/sap/squirrel.webp",
  tier: 4,
  baseAttack: 2,
  baseHealth: 5,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.shop == undefined) throw new Error("Expected shop to be defined");
      for (const food of ctx.shop.shopFoods)
        food.discount = (food.discount ?? 0) + ctx.level;

      return {
        target: [],
        change: `discounted ${ctx.shop.shopFoods.map((f) => f.type).join(", ")} by ${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Start of turn: Discount all shop food by ${level} gold.`,
};
