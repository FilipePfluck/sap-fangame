import { AbilityRelation, StaticPet, Tag, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { Apple } from "@/lib/foods/BaseGame/turtle/tier 1/apple";
import { BetterApple } from "@/lib/foods/BaseGame/turtle/tier 1/better-apple";
import { BestApple } from "@/lib/foods/BaseGame/turtle/tier 1/best-apple";

const APPLE_BY_LEVEL = [Apple, BetterApple, BestApple];

export const Worm: Readonly<StaticPet> = {
  name: "Worm",
  sprite: "/sap/Worm.png",
  tier: 2,
  baseAttack: 1,
  baseHealth: 4,
  isToken: false,
  tags: [Tag.Food],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [], {
        shop: { stocked: { food: APPLE_BY_LEVEL[ctx.level - 1], discount: 1 } },
      }).response;
    },
  }),
  description: (level: number) =>
    `Start of turn: Stock one 2-gold ${APPLE_BY_LEVEL[level - 1].name}.`,
};
