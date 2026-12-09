import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE, ProcessChange,
} from "@/lib/pets/ability";

const TRIGGER_LIMIT = 1;

export const Jerboa: Readonly<StaticPet> = {
  name: "Jerboa",
  sprite: "/sap/Jerboa.png",
  tier: 4,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Buff],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (!(ctx.bought?.food?.type.foodGroup == "apple")) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(Trigger.ate_food, TRIGGER_LIMIT);
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, ctx.team.getOther(ctx.self.pet), {
        stats: { value: [ctx.level, ctx.level] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Eats Apple: Give friends +${level} attack and +${level} health. Works 1 time per turn.`,
};
