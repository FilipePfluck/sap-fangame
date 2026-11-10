import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Monkey: Readonly<StaticPet> = {
  name: "Monkey",
  id: 44,
  sprite: "/sap/Monkey.png",
  tier: 5,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Buff],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.end_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [ctx.team.front()[0]], {
        stats: { value: [2 * ctx.level, 2 * ctx.level] },
      });
    },
  }),
  description: (level: number) =>
    `End turn: Give front-most friendly pet +${2 * level} attack and +${2 * level} health.`,
};