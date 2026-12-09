import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

const TRIGGER_LIMIT = 4;

export const Dragon: Readonly<StaticPet> = {
  name: "Dragon",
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
    fn: (ctx) => {
      if (ctx.bought?.pet == undefined) throw new Error("Bought not found.");

      const tier = ctx.bought.pet.tier;
      if (tier != 1) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.pet_buy,
        TRIGGER_LIMIT
      );
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, ctx.team.getOther(ctx.self.pet), {
        stats: { value: [ctx.level, ctx.level] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Tier 1 friend bought: Give friends +${level} attack and +${level} health. Works 4 times per turn.`,
};
