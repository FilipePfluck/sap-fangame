import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Dodo: Readonly<StaticPet> = {
  name: "Dodo",
  id: 23,
  sprite: "/sap/dodo.png",
  tier: 3,
  baseAttack: 4,
  baseHealth: 2,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friend = ctx.team.ahead(ctx.self.index);
      if (!friend) return [];

      return new ProcessChange(ctx, friend, {
        stats: {
          value: [Math.floor(ctx.source.pet.getAttack() * 0.5 * ctx.level), 0],
        },
      });
    },
  }),
  description: (level: number) =>
    `Start of battle: Give ${level * 50}% of attack to nearest friend ahead.`,
};
