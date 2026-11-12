import { EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, tryIncrementTriggerCount } from "@/lib/pets/ability";

export const Seagull: Readonly<StaticPet> = {
  name: "Seagull",
  sprite: "/sap/Seagull.webp",
  tier: 4,
  baseAttack: 4,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.friend_summoned,
    fn: (ctx) => {
      if (ctx.summonedIndex === undefined) return EMPTY_ABILITY_RESPONSE;

      const summoned = ctx.team[ctx.summonedIndex];
      const perk = ctx.self.perk;
      if (summoned == null) return EMPTY_ABILITY_RESPONSE;
      if (!perk || summoned.perk?.name === perk.name)
        return EMPTY_ABILITY_RESPONSE;

      if (
        !tryIncrementTriggerCount(ctx.self, Trigger.friend_summoned, ctx.level)
      ) return EMPTY_ABILITY_RESPONSE
      summoned.perk = { ...perk };

      return {
        target: [summoned],
        change: `gave ${perk.name}`
      };
    },
  }),
  description: (level: number) =>
    `Friend summoned: Copy this pet's food perk to it. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
