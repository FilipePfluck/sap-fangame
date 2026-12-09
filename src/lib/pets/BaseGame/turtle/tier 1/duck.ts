import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Duck: Readonly<StaticPet> = {
  name: "Duck",
  sprite: "/sap/duck.png",
  tier: 1,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Buff],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [], {
        shop: { stats: { value: [0, ctx.level], for: "Current" } },
      }).response;
    },
  }),
  description: (level: number) => `Sell: Give shop pets +${level} health.`,
};
