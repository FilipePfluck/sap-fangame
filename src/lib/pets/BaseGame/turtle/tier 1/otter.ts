import { AbilityRelation, StaticPet, Tag, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Otter: Readonly<StaticPet> = {
  name: "Otter",
  sprite: "/sap/otter.png",
  tier: 1,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Cycle],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.pet_buy,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friends = ctx.team?.getOther(ctx.source.pet);
      return new ProcessChange(ctx, pickN(friends, ctx.level), {
        stats: { value: [0, 1] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Buy: Give ${numberToText[level]} random friend +1 health.`,
};
