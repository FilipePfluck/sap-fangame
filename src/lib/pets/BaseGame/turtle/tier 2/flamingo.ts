import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Flamingo: Readonly<StaticPet> = {
  name: "Flamingo",
  id: 12,
  sprite: "/sap/Flamingo.png",
  tier: 2,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(
        { stats: { value: [ctx.level, ctx.level] } },
        ctx.team.allBehind(ctx.self.index).slice(0, 2),
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Faint: Give the two nearest friends behind +${level} attack and +${level} health.`,
};