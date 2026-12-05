import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Camel: Readonly<StaticPet> = {
  name: "Camel",
  sprite: "/sap/Camel.webp",
  tier: 3,
  baseAttack: 3,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [ctx.team.behind(ctx.self.index)], {
        stats: { value: [ctx.level, ctx.level * 2] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Hurt: Give the nearest friend behind +${level} attack and +${2 * level} health.`,
};