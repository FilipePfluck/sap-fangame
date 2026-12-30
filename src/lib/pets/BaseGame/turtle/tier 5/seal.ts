import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Seal: Readonly<StaticPet> = {
  name: "Seal",
  id: 48,
  sprite: "/sap/Seal.png",
  tier: 5,
  baseAttack: 3,
  baseHealth: 8,
  isToken: false,
  tags: [Tag.Food],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friends = ctx.team.getOther(ctx.self.pet);
      return new ProcessChange(ctx, pickN(friends, 3), {
        stats: { value: [ctx.level, 0] },
      });
    },
  }),
  description: (level: number) =>
    `Eats food: Give three random friends +${level} attack.`,
};