import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { BreadCrumbs } from "@/lib/foods/tier 1/bread-crumbs";

export const Pigeon: Readonly<StaticPet> = {
  name: "Pigeon",
  sprite: "/sap/pigeon.webp",
  tier: 1,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [], {
        shop: { stocked: { food: BreadCrumbs, quantity: ctx.level } },
      }).response;
    },
  }),
  description: (level: number) =>
    `Sell: Stock ${numberToText[level]} free Bread Crumbs.`,
};
