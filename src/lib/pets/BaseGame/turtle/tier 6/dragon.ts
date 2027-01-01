import { AbilityRelation, LimitPeriod, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 4;

export const Dragon: Readonly<StaticPet> = {
  name: "Dragon",
  id: 53,
  sprite: "/sap/Dragon.png",
  tier: 6,
  baseAttack: 3,
  baseHealth: 8,
  isToken: false,
  tags: [Tag.Cycle, Tag.Buff],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.pet_buy,
    relation: AbilityRelation.FRIEND,
    limit: { uses: TRIGGER_LIMIT, per: LimitPeriod.Turn },
    fn: (ctx) => {
      if (ctx.bought?.pet == undefined) throw new Error("Bought not found.");

      const tier = ctx.bought.pet.tier;
      if (tier != 1) return [];

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.pet_buy,
        TRIGGER_LIMIT
      );
      if (!hasUses) return [];

      return new ProcessChange({
        stats: { value: [ctx.level, ctx.level] },
      }, ctx.team.getOther(ctx.self.pet), ctx);
    },
  }),
  description: (level: number) =>
    `Tier 1 friend bought: Give friends +${level} attack and +${level} health. Works 4 times per turn.`,
};
