import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

const TIMES_BY_LEVEL = ["two", "three", "four"];
const TRIGGER_LIMIT = 2;

export const Cat: Readonly<StaticPet> = {
  name: "Cat",
  sprite: "/sap/Cat.png",
  tier: 6,
  baseAttack: 4,
  baseHealth: 5,
  isToken: false,
  tags: [Tag.Food, Tag.Buff],
  superTags: 1,
  abilities: createAbilityMap({
    trigger: Trigger.food_buy,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (!ctx.bought || !ctx.bought.food) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
      const effect = ctx.bought?.food?.type.effect;
      if (!(effect?.attack || effect?.health)) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.food_buy,
        TRIGGER_LIMIT
      );
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
      return new ProcessChange(ctx, [], { shop: { multiplier: ctx.level } })
        .response;
    },
  }),
  description: (level: number) =>
    `Shop food gives ${TIMES_BY_LEVEL[level - 1]} times attack and health. Works 2 times per turn.`,
};
