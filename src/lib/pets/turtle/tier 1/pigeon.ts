import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";
import { ShopActions } from "@/lib/game/ability-actions";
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
      const actions = new ShopActions(ctx);
      for (let i = 0; i < ctx.level; i++) actions.stockShopFood(BreadCrumbs);

      return {
        target: [],
        change: `stocked ${ctx.level} free Bread Crumbs`,
      };
    },
  }),
  description: (level: number) =>
    `Sell: Stock ${numberToText[level]} free Bread Crumbs.`,
};
