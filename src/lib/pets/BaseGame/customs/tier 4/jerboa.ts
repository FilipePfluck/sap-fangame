import { AbilityRelation, LimitPeriod, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 1;

export const Jerboa: Readonly<StaticPet> = {
  name: "Jerboa",
  id: 105,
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
    limit: { uses: TRIGGER_LIMIT, per: LimitPeriod.Turn },
    fn: (ctx) => {
      if (!(ctx.bought?.food?.type.foodGroup == "apple")) return [];
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.ate_food,
        TRIGGER_LIMIT
      );
      if (!hasUses) return [];

      return new ProcessChange(ctx, ctx.team.getOther(ctx.self.pet), {
        stats: { value: [ctx.level, ctx.level] },
      });
    },
  }),
  description: (level: number) =>
    `Eats Apple: Give friends +${level} attack and +${level} health. Works 1 time per turn.`,
};
