import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Boar: Readonly<StaticPet> = {
  name: "Boar",
  sprite: "/sap/boar.webp",
  tier: 6,
  baseAttack: 10,
  baseHealth: 6,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.before_attack,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [ctx.self.pet], {
        stats: { value: [4 * ctx.level, 2 * ctx.level] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Before attack: Gain +${4 * level} attack and +${2 * level} health.`,
};
