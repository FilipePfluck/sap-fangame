import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { BattleActions } from "@/lib/game/ability-actions";

export const Badger: Readonly<StaticPet> = {
  name: "Badger",
  sprite: "/sap/badger.webp",
  tier: 3,
  baseAttack: 6,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      // TODO - Update Badger to new ctx system
      const actions = new BattleActions(ctx);
      const damage = Math.floor(ctx.source.attack * 0.5 * ctx.level);
      const aheadTarget = [
        ...ctx.team.slice(0, ctx.sourceIndex).reverse(),
        ...ctx.enemyTeam,
      ].find((target) => target && target.health > 0);
      const behindTarget = ctx.team
        .slice(ctx.sourceIndex + 1)
        .find((target) => target && target.health > 0);

      const targets = [];
      if (aheadTarget) targets.push(aheadTarget);
      if (behindTarget) targets.push(behindTarget);
      for (const target of targets) actions.dealAbilityDamage(target, damage);

      return {
        target: targets,
        change: `dealt +${damage} damage`,
      };
    },
  }),
  description: (level) =>
    `Faint: Deal ${level * 50}% attack damage to adjacent pets.`,
};
