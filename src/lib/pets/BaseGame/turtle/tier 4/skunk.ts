import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Skunk: Readonly<StaticPet> = {
  name: "Skunk",
  id: 37,
  sprite: "/sap/skunk.png",
  tier: 4,
  baseAttack: 3,
  baseHealth: 5,
  isToken: false,
  tags: [Tag.Disruption],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team");
      const potentialTargets = ctx.enemyTeam.getLiving();
      if (potentialTargets.length == 0) return [];
      const target = potentialTargets.reduce((p, healthiest) =>
        p.getHealth() > healthiest.getHealth() ? p : healthiest
      );

      return new ProcessChange(
        {
          reduce: {
            value: 0.33 * ctx.level,
            type: "PERCENTAGE",
            stat: "HEALTH",
          },
        },
        [target],
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Start of battle: Reduce the highest health enemy by ${level * 33}% health.`,
};
