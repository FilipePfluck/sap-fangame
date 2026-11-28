import  { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { PeanutPerk } from "@/lib/perks/tier 7/peanut";
import { createAbilityMap } from "@/lib/pets/ability";

export const Scorpion: Readonly<StaticPet> = {
  name: "Scorpion",
  sprite: "/sap/scorpion.webp",
  tier: 5,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      ctx.self.pet.setPerk(PeanutPerk);

      return {
        target: [ctx.self.pet],
        change: `gained Peanut`,
      };
    },
  }),
  description: "Summoned: Gain Peanut perk.",
};
