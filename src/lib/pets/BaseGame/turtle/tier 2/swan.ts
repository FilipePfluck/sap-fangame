import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Swan: Readonly<StaticPet> = {
  name: "Swan",
  id: 19,
  sprite: "/sap/swan.png",
  tier: 2,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Gold],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange({
        shop: { gaveGold: ctx.level },
      }, [], ctx);
    },
  }),
  description: (level: number) => `Start of turn: Gain +${level} gold.`,
};
