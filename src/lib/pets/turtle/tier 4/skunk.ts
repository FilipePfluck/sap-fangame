import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";

import { createAbilityMap } from "@/lib/pets/ability";

export const Skunk: Readonly<StaticPet> = {
  name: "Skunk",
  sprite: "/sap/skunk.webp",
  tier: 4,
  baseAttack: 3,
  baseHealth: 5,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team");
      const potentialTargets = ctx.enemyTeam.getLiving();
      if (potentialTargets.length < 1) return EMPTY_ABILITY_RESPONSE;
      const target = potentialTargets.reduce((p, healthiest) =>
        p.getHealth() > healthiest.getHealth() ? p : healthiest
      );
      if (target === undefined) return EMPTY_ABILITY_RESPONSE;
      const effect = target.removePercentageHealth(0.33 * ctx.level);

      return {
        target: [target],
        change: `removed ${effect} health`,
      };
    },
  }),
  description: (level: number) =>
    `Start of battle: Reduce the highest health enemy by ${level * 33}% health.`,
};
