import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Pig: Readonly<StaticPet> = {
  name: "Pig",
  sprite: "/sap/pig.webp",
  tier: 1,
  baseAttack: 4,
  baseHealth: 1,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [], {
        shop: { gaveGold: ctx.level },
      }).response;
    },
  }),
  description: (level: number) => `Sell: Gain +${level} gold.`,
};
