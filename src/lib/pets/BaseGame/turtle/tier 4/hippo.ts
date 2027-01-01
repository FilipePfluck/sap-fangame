import { AbilityRelation, LimitPeriod, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 3;

export const Hippo: Readonly<StaticPet> = {
  name: "Hippo",
  id: 34,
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
    limit: { uses: TRIGGER_LIMIT, per: LimitPeriod.Battle },
    fn: (ctx) => {
      const hasUses = ctx.source.pet.logAndVerifyAbilityLimit(
        Trigger.knock_out,
        TRIGGER_LIMIT
      );
      if (!hasUses) return [];
      return new ProcessChange(
        {
          stats: { value: [3 * ctx.level, 3 * ctx.level] },
        },
        [ctx.self.pet],
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Knock out: Gain +${3 * level} attack and +${3 * level} health. Works 3 times per battle.`,
};
