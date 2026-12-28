import { AbilityContext, AbilityRelation, type StaticPet, Tag, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const FarmerMouse: Readonly<StaticPet> = {
  name: "Farmer Mouse",
  sprite: "/sap/Farmer_Mouse.png",
  tier: 1,
  baseAttack: 2,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Food],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.end_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx: AbilityContext) => {
      ProcessChange
    },
  }),
  description: "TODO",
};
