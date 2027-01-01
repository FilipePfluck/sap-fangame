import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { BreadCrumbs } from "@/lib/foods/BaseGame/turtle/token/bread-crumbs";

export const Pigeon: Readonly<StaticPet> = {
  name: "Pigeon",
  id: 10,
  sprite: "/sap/pigeon.png",
  tier: 1,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Food],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange({
        shop: { stocked: { food: BreadCrumbs, quantity: ctx.level } },
      }, [], ctx);
    },
  }),
  description: (level: number) =>
    `Sell: Stock ${numberToText[level]} free Bread Crumbs.`,
};
