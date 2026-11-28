import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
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
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      const logTarget = [ctx.self.pet.clone()];
      ctx.self.pet.addStats([
        STATS_PER_LEVEL * ctx.level,
        STATS_PER_LEVEL * ctx.level,
      ]);

      return {
        target: logTarget,
        change: `gained +${ctx.level * STATS_PER_LEVEL}/${ctx.level * STATS_PER_LEVEL}`,
      };
    },
  }),
  description: (level: number) =>
    `Friend faints: Gain +${STATS_PER_LEVEL * level} attack and +${STATS_PER_LEVEL * level} health.`,
};
