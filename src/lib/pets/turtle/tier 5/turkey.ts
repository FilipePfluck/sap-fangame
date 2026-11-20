import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Turkey: Readonly<StaticPet> = {
  name: "Turkey",
  sprite: "/sap/Turkey.webp",
  tier: 5,
  baseAttack: 3,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    source: { relation: AbilityRelation.FRIEND, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const index = ctx.summonedIndex;
      if (index === undefined) return EMPTY_ABILITY_RESPONSE;
      const summoned = ctx.team[index];
      if (!summoned || summoned.health <= 0) return EMPTY_ABILITY_RESPONSE;
      summoned.attack += 3 * ctx.level;
      summoned.health += ctx.level;

      return {
        target: [ctx.team[index]!],
        change: `gave +${3 * ctx.level}/${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${3 * level} attack and +${level} health.`,
};