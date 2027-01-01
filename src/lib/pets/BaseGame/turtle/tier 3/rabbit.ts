import { AbilityRelation, LimitPeriod, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 3;

export const Rabbit: Readonly<StaticPet> = {
  name: "Rabbit",
  id: 29,
  sprite: "/sap/Rabbit.png",
  tier: 3,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Food],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    relation: AbilityRelation.FRIENDLY,
    limit: { uses: TRIGGER_LIMIT, per: LimitPeriod.Turn },
    fn: (ctx) => {
      if (ctx.source == undefined)
        throw new Error("Expected source to be defined");

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.ate_food,
        TRIGGER_LIMIT
      );
      if (!hasUses) return [];

      return new ProcessChange(
        {
          stats: { value: [0, ctx.level] },
        },
        [ctx.source.pet],
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Friendly ate food: Give them +${level} health. Works 3 times per turn.`,
};
