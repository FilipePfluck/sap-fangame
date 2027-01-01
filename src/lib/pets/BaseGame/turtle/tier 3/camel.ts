import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Camel: Readonly<StaticPet> = {
  name: "Camel",
  id: 22,
  sprite: "/sap/Camel.png",
  tier: 3,
  baseAttack: 3,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Hurt],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange({
        stats: { value: [ctx.level, ctx.level * 2] },
      }, ctx.team.behind(ctx.self.index), ctx);
    },
  }),
  description: (level: number) =>
    `Hurt: Give the nearest friend behind +${level} attack and +${2 * level} health.`,
};