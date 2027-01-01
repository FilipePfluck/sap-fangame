import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Boar: Readonly<StaticPet> = {
  name: "Boar",
  id: 51,
  sprite: "/sap/boar.png",
  tier: 6,
  baseAttack: 10,
  baseHealth: 6,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.before_attack,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(
        {
          stats: { value: [4 * ctx.level, 2 * ctx.level] },
        },
        [ctx.self.pet],
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Before attack: Gain +${4 * level} attack and +${2 * level} health.`,
};
