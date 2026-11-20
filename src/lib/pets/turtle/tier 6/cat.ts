import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

const TIMES_BY_LEVEL = ["two", "three", "four"];
const TRIGGER_LIMIT = 2;

export const Cat: Readonly<StaticPet> = {
  name: "Cat",
  sprite: "/sap/Cat.webp",
  tier: 6,
  baseAttack: 4,
  baseHealth: 5,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.food_bought,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (!ctx.bought || !ctx.bought.food) return EMPTY_ABILITY_RESPONSE;
      const effect = ctx.bought?.food?.type.effect;
      if (!(effect?.attack || effect?.health)) return EMPTY_ABILITY_RESPONSE;
      if (ctx.self.logAndVerifyAbilityLimit(Trigger.food_bought, TRIGGER_LIMIT))
        return EMPTY_ABILITY_RESPONSE;

      ctx.bought.food.multiplier += ctx.level;

      return {
        target: [],
        change: `added x${ctx.level + 1} multiplier to ${ctx.bought.food.type.name}`,
      };
    },
  }),
  description: (level: number) =>
    `Shop food gives ${TIMES_BY_LEVEL[level - 1]} times attack and health. Works 2 times per turn.`,
};
