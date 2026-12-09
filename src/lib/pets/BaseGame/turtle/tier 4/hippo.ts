import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

const TRIGGER_LIMIT = 3;

export const Hippo: Readonly<StaticPet> = {
  name: "Hippo",
  sprite: "/sap/hippo.png",
  tier: 4,
  baseAttack: 4,
  baseHealth: 7,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.knock_out,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const hasUses = ctx.source.pet.logAndVerifyAbilityLimit(
        Trigger.knock_out,
        TRIGGER_LIMIT
      );
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
      return new ProcessChange(ctx, [ctx.self.pet], {
        stats: { value: [3 * ctx.level, 3 * ctx.level] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Knock out: Gain +${3 * level} attack and +${3 * level} health. Works 3 times per battle.`,
};
