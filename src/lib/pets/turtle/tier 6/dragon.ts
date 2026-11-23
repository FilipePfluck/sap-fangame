import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 4;

export const Dragon: Readonly<StaticPet> = {
  name: "Dragon",
  sprite: "/sap/Dragon.png",
  tier: 6,
  baseAttack: 3,
  baseHealth: 8,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.pet_buy,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      if (ctx.bought?.pet == undefined) throw new Error("Bought not found.");

      const tier = ctx.bought.pet.tier;
      if (tier != 1) return EMPTY_ABILITY_RESPONSE;

      const outOfTriggers = ctx.self.logAndVerifyAbilityLimit(
        Trigger.pet_buy,
        TRIGGER_LIMIT
      );
      if (outOfTriggers) return EMPTY_ABILITY_RESPONSE;

      const buffTargets = ctx.team.getOther(ctx.self)
      const logTargets = buffTargets.map((p) => p.clone());
      buffTargets.forEach((target) => target.addStats([ctx.level, ctx.level]));

      return {
        target: logTargets,
        change: `gave +${ctx.level}/${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Tier 1 friend bought: Give friends +${level} attack and +${level} health. Works 4 times per turn.`,
};
