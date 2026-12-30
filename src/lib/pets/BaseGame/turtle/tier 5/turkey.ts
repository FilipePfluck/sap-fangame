import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Turkey: Readonly<StaticPet> = {
  name: "Turkey",
  id: 50,
  sprite: "/sap/Turkey.png",
  tier: 5,
  baseAttack: 3,
  baseHealth: 4,
  isToken: false,
  tags: [Tag.Summon],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      return new ProcessChange(ctx, [ctx.source.pet], {
        stats: { value: [3 * ctx.level, ctx.level] },
      });
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${3 * level} attack and +${level} health.`,
};