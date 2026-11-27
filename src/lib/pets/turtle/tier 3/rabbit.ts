import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { pickN } from "@/lib/utils/random";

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
      if (!ctx.source) throw new Error("Source not found");

      const hasUses = ctx.self.logAndVerifyAbilityLimit(
        Trigger.ate_food,
        TRIGGER_LIMIT
      );
      if (!hasUses) return EMPTY_ABILITY_RESPONSE
      const logTarget = [ctx.source.clone()]
      ctx.source.addHealth(ctx.level);

      return {
        target: logTarget,
        change: `gave +${ctx.level} health`,
      };
    },
  }),
  description: (level: number) =>
    `Friendly ate food: Give them +${level} health. Works 3 times per turn.`,
};
