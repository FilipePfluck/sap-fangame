import {
  AbilityRelation,
  StaticPet,
 Tag, Trigger,
} from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Beaver: Readonly<StaticPet> = {
  name: "Beaver",
  sprite: "/sap/beaver.png",
  tier: 1,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Cycle],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friends = ctx.team.getOther(ctx.source.pet);
      return new ProcessChange(ctx, pickN(friends, 2), {
        stats: { value: [ctx.level, 0] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Sell: Give two random friends +${level} attack.`,
};
