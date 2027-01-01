import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const AdultFlounder: Readonly<StaticPet> = {
  name: "Adult Flounder",
  id: 139,
  sprite: "/sap/Adult_Flounder.png",
  tier: 5,
  baseAttack: 2,
  baseHealth: 4,
  isToken: true,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.transformed,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange({
        xp: ctx.level,
      }, ctx.team.getOther(ctx.self.pet).slice(-2), ctx);
    },
  }),
  description: (level: number) =>
    `Transformed: Give the two back-most friends +${level} experience.`,
};
