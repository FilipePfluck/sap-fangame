import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Seal: Readonly<StaticPet> = {
  name: "Seal",
  sprite: "/sap/Seal.webp",
  tier: 5,
  baseAttack: 3,
  baseHealth: 8,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friends = ctx.team.getOther(ctx.self.pet);
      return new ProcessChange(ctx, pickN(friends, 3), {
        stats: { value: [ctx.level, 0] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Eats food: Give three random friends +${level} attack.`,
};