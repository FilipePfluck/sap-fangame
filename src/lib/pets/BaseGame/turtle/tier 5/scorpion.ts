import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { Tag } from "@/lib/types";
import { PeanutPerk } from "@/lib/perks/tier 7/peanut";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Scorpion: Readonly<StaticPet> = {
  name: "Scorpion",
  id: 47,
  sprite: "/sap/scorpion.png",
  tier: 5,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Perk],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange({
        perk: { type: PeanutPerk },
      }, [ctx.self.pet], ctx);
    },
  }),
  description: "Summoned: Gain Peanut perk.",
};
