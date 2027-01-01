import {
  AbilityContext,
  AbilityRelation,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const FrilledDragon: Readonly<StaticPet> = {
  name: "Frilled Dragon",
  id: 74,
  sprite: "/sap/Frilled_Dragon.png",
  tier: 1,
  baseAttack: 1,
  baseHealth: 1,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx: AbilityContext) => {
      const friendly = ctx.team.getOther(ctx.self.pet);
      const multiplier =
        friendly
          .map(
            (p) =>
              p.hasAbility(Trigger.faint) &&
              p.getAbilityRelation(Trigger.faint) == AbilityRelation.SELF
          )
          .reduce((sum, i) => sum + (i ? 1 : 0), 0) ?? 1;
      return new ProcessChange(
        { stats: { value: [ctx.level, ctx.level], multiplier } },
        [ctx.self.pet],
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Start of Battle: Gain +${level}/+${level} per friendly Faint pet`,
};
