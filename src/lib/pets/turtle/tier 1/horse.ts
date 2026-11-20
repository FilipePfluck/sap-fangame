import {
  AbilityRelation,
  AbilityTeam,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Horse: Readonly<StaticPet> = {
  name: "Horse",
  sprite: "/sap/horse.webp",
  tier: 1,
  baseAttack: 2,
  baseHealth: 1,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    source: { relation: AbilityRelation.FRIEND, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const target = ctx.team[ctx.summonedIndex!];

      if (!target || target.health <= 0) return EMPTY_ABILITY_RESPONSE;
      target.attack += ctx.level;
      target.tempAttack = (target.tempAttack ?? 0) + ctx.level;

      return {
        target: [target],
        change: `gave +${ctx.level} temporary attack`,
      };
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${level} attack until next turn.`,
};
