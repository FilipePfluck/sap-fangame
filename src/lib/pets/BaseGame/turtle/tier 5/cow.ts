import { AbilityRelation, StaticPet, Tag, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { Milk } from "@/lib/foods/BaseGame/turtle/tier 1/milk";
import { BetterMilk } from "@/lib/foods/BaseGame/turtle/tier 1/better-milk";
import { BestMilk } from "@/lib/foods/BaseGame/turtle/tier 1/best-milk";

const MILK_BY_LEVEL = [Milk, BetterMilk, BestMilk];

export const Cow: Readonly<StaticPet> = {
  name: "Cow",
  sprite: "/sap/Cow.png",
  tier: 5,
  baseAttack: 4,
  baseHealth: 6,
  isToken: false,
  tags: [Tag.Food, Tag.Cycle],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.pet_buy,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [], {
        shop: {
          stocked: {
            food: MILK_BY_LEVEL[ctx.level - 1],
            discount: 3,
            quantity: 2,
            replaced: true,
          },
        },
      }).response;
    },
  }),
  description: (level: number) =>
    `Buy: Replace shop food with two free ${MILK_BY_LEVEL[level - 1].name}.`,
};
