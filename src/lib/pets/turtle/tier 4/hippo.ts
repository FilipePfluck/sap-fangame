import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 3;

export const Hippo: Readonly<StaticPet> = {
  name: "Hippo",
  sprite: "/sap/hippo.webp",
  tier: 4,
  baseAttack: 4,
  baseHealth: 7,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.knock_out,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const hasUses = ctx.source.logAndVerifyAbilityLimit(
        Trigger.knock_out,
        TRIGGER_LIMIT
      );
      if (!hasUses) return EMPTY_ABILITY_RESPONSE;
      const logTarget = [ctx.self.clone()];
      ctx.self.addStats([3 * ctx.level, 3 * ctx.level]);

      return {
        target: logTarget,
        change: `gained +${ctx.level * 3}/+${ctx.level * 3}`,
      };
    },
  }),
  description: (level: number) =>
    `Knock out: Gain +${3 * level} attack and +${3 * level} health. Works 3 times per battle.`,
};
