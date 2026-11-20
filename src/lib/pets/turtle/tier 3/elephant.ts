import {
  AbilityRelation,
  AbilityResponse,
  AbilityTeam,
  DamageType,
  EMPTY_ABILITY_RESPONSE,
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
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.team == undefined) throw new Error("Expected team to be defined");
      const response: AbilityResponse = {
        target: [],
        change: "dealt 1 damage",
      };

      for (let i = 0; i < ctx.level; i++) {
        const target = ctx.team.behind(ctx.source.getId());
        if (!target) return response;
        response.target.push(target.clone());
        target.takeDamage(1, DamageType.ABILITY);
      }

      return response;
    },
  }),
  description: (level: number) =>
    level > 1
      ? `After attack: Deal 1 damage to the nearest friend behind. Triggers ${level} times.`
      : "After attack: Deal 1 damage to the nearest friend behind.",
};