import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Snail: Readonly<StaticPet> = {
  name: "Snail",
  sprite: "/sap/snail.webp",
  tier: 2,
  baseAttack: 2,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.end_turn,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.lastBattleResult !== "LOSS") return EMPTY_ABILITY_RESPONSE;

      const targets = ctx.team?.allAhead(ctx.source.getId()).slice(-3);
      if (!targets) return EMPTY_ABILITY_RESPONSE;
      const logTargets = targets.map((p) => p.clone());

      for (const target of targets) target.addAttack(ctx.level);

      return {
        target: logTargets,
        change: `gave +${ctx.level} attack`,
      };
    },
  }),
  description: (level: number) =>
    `End turn: If you lost last battle, give the three nearest friends ahead +${level} attack.`,
};
