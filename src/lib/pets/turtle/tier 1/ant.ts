import {
  AbilityRelation,
  AbilityTeam,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";

export const Ant: Readonly<StaticPet> = {
  name: "Ant",
  sprite: "/sap/ant.webp",
  tier: 1,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const friends = ctx.team?.getOther(ctx.source);
      if (!friends || friends.length === 0) return EMPTY_ABILITY_RESPONSE;
      const target = pickRandom(friends);
      target.addAttack(ctx.level);
      target.addHealth(ctx.level);

      return {
        target: [target],
        change: `gave +${ctx.level}/+${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Give one random friend +${level} attack and +${level} health.`,
};
