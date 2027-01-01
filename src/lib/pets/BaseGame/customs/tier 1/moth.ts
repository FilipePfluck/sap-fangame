import {
  AbilityContext,
  AbilityRelation,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Moth: Readonly<StaticPet> = {
  name: "Moth",
  id: 70,
  sprite: "/sap/Moth.png",
  tier: 1,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx: AbilityContext) => {
      return new ProcessChange(
        { stats: { value: [2 * ctx.level, 0] } },
        ctx.team.front(),
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Start of Battle: Give front friendly pet +${2 * level} attack`,
};
