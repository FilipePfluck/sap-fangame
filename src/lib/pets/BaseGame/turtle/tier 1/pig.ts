import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Pig: Readonly<StaticPet> = {
  name: "Pig",
  sprite: "/sap/pig.png",
  tier: 1,
  baseAttack: 4,
  baseHealth: 1,
  isToken: false,
  tags: [Tag.Cycle, Tag.Gold],
  superTags: 0,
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
