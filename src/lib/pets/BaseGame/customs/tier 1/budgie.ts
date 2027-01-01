import { Tag, type StaticPet, Trigger, AbilityRelation } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { PopcornPerk } from "@/lib/perks/tier 6/popcorn";

export const Budgie: Readonly<StaticPet> = {
  name: "Budgie",
  id: 72,
  sprite: "/sap/Budgie.png",
  tier: 1,
  baseAttack: 1,
  baseHealth: 1,
  isToken: false,
  tags: [Tag.Summon, Tag.Perk],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange({
        perk: { type: PopcornPerk },
        stats: { value: [0, ctx.level] },
      }, [ctx.self.pet], ctx);
    },
  }),
  description: (level: number) =>
    `Start of Battle: Gain +${level} health and Popcorn`,
};
