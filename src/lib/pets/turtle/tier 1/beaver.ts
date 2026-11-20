import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";

export const Beaver: Readonly<StaticPet> = {
  name: "Beaver",
  sprite: "/sap/beaver.webp",
  tier: 1,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.team == undefined) return EMPTY_ABILITY_RESPONSE;
      const friends = ctx.team.getOther(ctx.source);
      const targets = pickN(friends, 2);
      const logTargets = targets.map((p) => p.clone());
      for (const target of targets) target.addAttack(ctx.level);

      return {
        target: logTargets,
        change: `gave +${ctx.level} attack`,
      };
    },
  }),
  description: (level: number) =>
    `Sell: Give two random friends +${level} attack.`,
};
