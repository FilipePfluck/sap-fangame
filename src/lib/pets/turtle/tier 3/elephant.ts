import {
  AbilityRelation,
  AbilityResponse,
  DamageType,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Elephant: Readonly<StaticPet> = {
  name: "Elephant",
  sprite: "/sap/Elephant.png",
  tier: 3,
  baseAttack: 3,
  baseHealth: 7,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.after_attack,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {

      const response: AbilityResponse = {
        target: [],
        change: "dealt 1 damage",
      };

      for (let i = 0; i < ctx.level; i++) {
        const target = ctx.team.behind(ctx.self.index);
        if (!target) return response;
        response.target.push(target.clone());
        target.takeDamage(1, ctx.self.pet, DamageType.ABILITY);
      }

      return response;
    },
  }),
  description: (level: number) =>
    level > 1
      ? `After attack: Deal 1 damage to the nearest friend behind. Triggers ${level} times.`
      : "After attack: Deal 1 damage to the nearest friend behind.",
};