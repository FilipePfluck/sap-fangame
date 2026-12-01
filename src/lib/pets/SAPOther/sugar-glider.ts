import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { ShopActions } from "@/lib/game/ability-actions";
import { FOOD_COST } from "@/lib/game/costs";
import { Cupcake } from "@/lib/foods/tier 3/cupcake";

const EFFECT_BY_LEVEL = ["", " with double effect", " with triple effect"];

export const SugarGlider: Readonly<StaticPet> = {
  name: "Sugar Glider",
  sprite: "/sap/Sugar_Glider.png",
  tier: 3,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      new ShopActions(ctx).stockShopFood(Cupcake, {
        discount: Cupcake.cost ?? FOOD_COST,
        multiplier: ctx.level,
      });

      return {
        targets: [],
        change: `stocked one free Cupcake${EFFECT_BY_LEVEL[ctx.level - 1]}`,
      }
    },
  }),
  description: (level: number) =>
    `Start of turn: Stock one free Cupcake${EFFECT_BY_LEVEL[level - 1]}.`,
};
