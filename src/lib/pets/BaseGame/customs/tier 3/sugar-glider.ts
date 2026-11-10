import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { Cupcake } from "@/lib/foods/BaseGame/turtle/tier 2/cupcake";

const EFFECT_BY_LEVEL = ["", " with double effect", " with triple effect"];

export const SugarGlider: Readonly<StaticPet> = {
  name: "Sugar Glider",
  id: 98,
  sprite: "/sap/Sugar_Glider.png",
  tier: 3,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Food],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [], {
        shop: {
          stocked: { food: Cupcake, multiplier: ctx.level, discount: 3 },
        },
      });
    },
  }),
  description: (level: number) =>
    `Start of turn: Stock one free Cupcake${EFFECT_BY_LEVEL[level - 1]}.`,
};
