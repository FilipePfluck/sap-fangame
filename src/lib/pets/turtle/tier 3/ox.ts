import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/melon";
import { createAbilityMap } from "@/lib/pets/ability";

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
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.AHEAD, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (
        ctx.source.logAndVerifyAbilityLimit(
          Trigger.friend_ahead_faints,
          TRIGGER_LIMIT
        )
      )
        return EMPTY_ABILITY_RESPONSE;

      ctx.source.addAttack(1);
      ctx.source.setPerk(MelonPerk);

      return {
        target: [ctx.source],
        change: `gained +1 attack and Melon`,
      };
    },
  }),
  description: (level: number) =>
    `Friend ahead faints: Gain Melon perk and +1 attack. Works ${level} time per turn.`,
};
