import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Swan: Readonly<StaticPet> = {
  name: "Swan",
  sprite: "/sap/swan.webp",
  tier: 2,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.gold?.delta == undefined) ctx.gold = { delta: 0 };
      ctx.gold.delta += ctx.level;

      return {
        target: [],
        change: `gained ${ctx.level} gold`,
      };
    },
  }),
  description: (level: number) => `Start of turn: Gain +${level} gold.`,
};
