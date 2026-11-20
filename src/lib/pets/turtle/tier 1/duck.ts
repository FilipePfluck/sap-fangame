import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Duck: Readonly<StaticPet> = {
  name: "Duck",
  sprite: "/sap/duck.webp",
  tier: 1,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.shop == undefined) throw new Error("Shop undefined");
      for (const shopPet of ctx.shop.shopPets)
        shopPet.tempHealthBonus = (shopPet.tempHealthBonus ?? 0) + ctx.level;

      return {
        target: [],
        change: `gave +${ctx.level} health to shop pets`,
      };
    },
  }),
  description: (level: number) => `Sell: Give shop pets +${level} health.`,
};
