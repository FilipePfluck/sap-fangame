import {
  AbilityRelation,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Ant: Readonly<StaticPet> = {
  name: "Ant",
  id: 1,
  sprite: "/sap/ant.png",
  tier: 1,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friends = ctx.team?.getOther(ctx.source.pet);
      if (!friends || friends.length === 0) return [];

      return new ProcessChange(ctx, [pickRandom(friends)], {
        stats: { value: [ctx.level, ctx.level] },
      });
    },
  }),
  description: (level: number) =>
    `Faint: Give one random friend +${level} attack and +${level} health.`,
};
