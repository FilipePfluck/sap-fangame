import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Pig: Readonly<StaticPet> = {
  name: "Pig",
  sprite: "/sap/pig.webp",
  tier: 1,
  baseAttack: 4,
  baseHealth: 1,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      console.log("Activated");
      if (ctx.gold == undefined) ctx.gold = { delta: 0 };
      ctx.gold.delta += ctx.level;

      return {
        target: [],
        change: `gave +${ctx.level} gold`,
      };
    },
  }),
  description: (level: number) => `Sell: Gain +${level} gold.`,
};
