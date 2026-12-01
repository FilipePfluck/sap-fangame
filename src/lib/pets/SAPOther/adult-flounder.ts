import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

const FRIENDS_GIVEN_EXPERIENCE = 2;

export const AdultFlounder: Readonly<StaticPet> = {
  name: "Adult Flounder",
  sprite: "/sap/Adult_Flounder.png",
  tier: 5,
  baseAttack: 2,
  baseHealth: 4,
  isToken: true,
  abilities: createAbilityMap({
    trigger: Trigger.transformed,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const targets = ctx.team.getOther(ctx.self.pet).slice(-FRIENDS_GIVEN_EXPERIENCE);
      const logTargets = targets.map(p => p.clone());
      for (const friend of targets) friend.addXp(ctx.level);

      return {
        targets: logTargets,
        change: `gave +${ctx.level} experience`,
      }
    },
  }),
  description: (level: number) =>
    `Transformed: Give the two back-most friends +${level} experience.`,
};
