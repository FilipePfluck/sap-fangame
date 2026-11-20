import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { CoconutPerk } from "@/lib/perks/coconut";

export const Gorilla: Readonly<StaticPet> = {
  name: "Gorilla",
  sprite: "/sap/Gorilla.webp",
  tier: 6,
  baseAttack: 7,
  baseHealth: 10,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.source.logAndVerifyAbilityLimit(Trigger.hurt, ctx.level))
        return EMPTY_ABILITY_RESPONSE;
      // TODO - Gain the perk through a "gain perk" action that fires
      // friend-ate-food triggers (e.g. Rabbit), instead of setting it directly.
      ctx.source.setPerk(CoconutPerk);

      return {
        target: [ctx.source],
        change: "gained Coconut",
      };
    },
  }),
  description: (level: number) =>
    `Hurt: Gain Coconut. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
