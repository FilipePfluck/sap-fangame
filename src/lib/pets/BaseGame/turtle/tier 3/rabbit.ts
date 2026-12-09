import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

const TRIGGER_LIMIT = 3;

export const Rabbit: Readonly<StaticPet> = {
  name: "Rabbit",
  sprite: "/sap/Rabbit.webp",
  tier: 3,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    relation: AbilityRelation.FRIENDLY,
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.ate_food,
        TRIGGER_LIMIT
      );
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, [ctx.source.pet], {
        stats: { value: [0, ctx.level] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Friendly ate food: Give them +${level} health. Works 3 times per turn.`,
};
