import { AbilityRelation, LimitPeriod, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

const TIMES_BY_LEVEL = ["two", "three", "four"];
const TRIGGER_LIMIT = 2;

export const Cat: Readonly<StaticPet> = {
  name: "Cat",
  id: 52,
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
    limit: { uses: TRIGGER_LIMIT, per: LimitPeriod.Turn },
    fn: (ctx) => {
      if (!ctx.bought || !ctx.bought.food) return [];
      const effect = ctx.bought?.food?.type.effect;
      if (!(effect?.attack || effect?.health)) return [];

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.food_buy,
        TRIGGER_LIMIT
      );
      if (!hasUses) return [];
      return new ProcessChange(ctx, [], { shop: { multiplier: ctx.level } });
    },
  }),
  description: (level: number) =>
    `Shop food gives ${TIMES_BY_LEVEL[level - 1]} times attack and health. Works 2 times per turn.`,
};
