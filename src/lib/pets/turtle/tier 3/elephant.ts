import { AbilityResponse, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { BattleActions } from "@/lib/game/ability-actions";

export const Elephant: Readonly<StaticPet> = {
  name: "Elephant",
  sprite: "/sap/Elephant.png",
  tier: 3,
  baseAttack: 3,
  baseHealth: 7,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.after_attack,
    fn: (ctx) => {
      const actions = new BattleActions(ctx);
      const response: AbilityResponse = {
        target: [],
        change: 'dealt 1 damage',
      }

      for (let i = 0; i < ctx.level; i++) {
        const target = ctx.team
          .slice(ctx.selfIndex + 1)
          .find((friend) => friend && friend.health > 0);
        if (!target) return response;
        response.target.push(target);
        actions.dealAbilityDamage(target, 1);
      }

      return response;
    },
  }),
  description: (level: number) =>
    level > 1
      ? `After attack: Deal 1 damage to the nearest friend behind. Triggers ${level} times.`
      : "After attack: Deal 1 damage to the nearest friend behind.",
};