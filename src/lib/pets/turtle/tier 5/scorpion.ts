import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { PeanutPerk } from "@/lib/perks/tier 7/peanut";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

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
      return new ProcessChange(ctx, [ctx.self.pet], {
        perk: { type: PeanutPerk },
      }).response;
    },
  }),
  description: "Summoned: Gain Peanut perk.",
};
