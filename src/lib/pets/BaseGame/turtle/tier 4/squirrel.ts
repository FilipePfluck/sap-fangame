import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Squirrel: Readonly<StaticPet> = {
  name: "Squirrel",
  id: 38,
  sprite: "/sap/squirrel.png",
  tier: 4,
  baseAttack: 2,
  baseHealth: 5,
  isToken: false,
  tags: [Tag.Food],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange({
        shop: { discount: { value: ctx.level, food: true } },
      }, [], ctx);
    },
  }),
  description: (level: number) =>
    `Start of turn: Discount all shop food by ${level} gold.`,
};
