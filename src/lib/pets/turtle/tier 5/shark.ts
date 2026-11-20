import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

const STATS_PER_LEVEL = 2;

export const Shark: Readonly<StaticPet> = {
  name: "Shark",
  sprite: "/sap/Shark.png",
  tier: 5,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.FRIEND, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      ctx.source.addStats([
        STATS_PER_LEVEL * ctx.level,
        STATS_PER_LEVEL * ctx.level,
      ]);

      return {
        target: [ctx.source],
        change: `gained +${ctx.level * STATS_PER_LEVEL}/${ctx.level * STATS_PER_LEVEL}`,
      };
    },
  }),
  description: (level: number) =>
    `Friend faints: Gain +${STATS_PER_LEVEL * level} attack and +${STATS_PER_LEVEL * level} health.`,
};
