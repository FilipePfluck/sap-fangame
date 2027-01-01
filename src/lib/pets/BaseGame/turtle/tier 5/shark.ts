import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";


export const Shark: Readonly<StaticPet> = {
  name: "Shark",
  id: 49,
  sprite: "/sap/Shark.png",
  tier: 5,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Summon],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      return new ProcessChange({
        stats: { value: [2 * ctx.level, 2 * ctx.level] },
      }, [ctx.self.pet], ctx);
    },
  }),
  description: (level: number) =>
    `Friend faints: Gain +${2 * level} attack and +${2 * level} health.`,
};
