import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Mammoth: Readonly<StaticPet> = {
  name: "Mammoth",
  id: 57,
  sprite: "/sap/Mammoth.png",
  tier: 6,
  baseAttack: 4,
  baseHealth: 12,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, ctx.team.getOther(ctx.self.pet), {
        stats: { value: [2 * ctx.level, 2 * ctx.level] },
      });
    },
  }),
  description: (level: number) =>
    `Faint: Give all friends +${2 * level} attack and +${2 * level} health.`,
};