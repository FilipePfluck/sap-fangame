import { EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/melon";
import {
  createAbilityMap,
  tryIncrementTriggerCount,
} from "@/lib/pets/ability";

const TRIGGER_LIMIT = 1;

// TODO - The real ability is "Gain Melon perk and +1 attack. Works 1 / 2 / 3
// times per turn"; this one scales the attack with level instead.
export const Ox: Readonly<StaticPet> = {
  name: "Ox",
  sprite: "/sap/Ox.webp",
  tier: 3,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.friend_ahead_faints,
    fn: (ctx) => {
      if (
        !tryIncrementTriggerCount(
          ctx.self,
          Trigger.friend_ahead_faints,
          TRIGGER_LIMIT
        )
      )
        return EMPTY_ABILITY_RESPONSE;

      ctx.self.attack += 1;
      ctx.self.perk = { ...MelonPerk };
      
      return {
        target: [ctx.self],
        change: `gained +1 attack and Melon`,
      }
    },
  }),
  description: (level: number) =>
    `Friend ahead faints: Gain Melon perk and +1 attack. Works ${level} time per turn.`,
};
