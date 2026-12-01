import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 1;

export const Jerboa: Readonly<StaticPet> = {
  name: "Jerboa",
  sprite: "/sap/Jerboa.png",
  tier: 4,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (!(ctx.bought?.food?.type.foodGroup == "apple")) return EMPTY_ABILITY_RESPONSE;
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(Trigger.ate_food, TRIGGER_LIMIT);
      
      if (!hasUses) return EMPTY_ABILITY_RESPONSE;
      const targets = ctx.team.getLiving();
      const logTargets = targets.map((p) => p.clone());

      for (const target of targets) target.addStats([ctx.level, ctx.level]);

      return {
        targets: logTargets,
        change: `gave +${ctx.level}/${ctx.level}`
      }
    },
  }),
  description: (level: number) =>
    `Eats Apple: Give friends +${level} attack and +${level} health. Works 1 time per turn.`,
};
