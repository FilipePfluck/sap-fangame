import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Peacock: Readonly<StaticPet> = {
  name: "Peacock",
  id: 15,
  sprite: "/sap/Peacock.png",
  tier: 2,
  baseAttack: 2,
  baseHealth: 5,
  isToken: false,
  tags: [Tag.Hurt],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [ctx.self.pet], {
        stats: { value: [3 * ctx.level, 0] },
      });
    },
  }),
  description: (level: number) => `Hurt: Gain +${3 * level} attack.`,
};