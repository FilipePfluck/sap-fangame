import {
  AbilityRelation,
  AbilityTeam,
  DamageType,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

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
      if (ctx.team == undefined) throw new Error("Expected team to be defined");
      const allyBehind = ctx.team.behind(ctx.source.getId());
      const allyAhead = ctx.team.ahead(ctx.source.getId());

      if (!ctx.inShop && ctx.enemyTeam == undefined)
        throw new Error("Expected enemy team to be defined in battle");
      const frontEnemy = ctx.enemyTeam ? ctx.enemyTeam.front()[0] : undefined;

      const targets = [];
      if (allyBehind) targets.push(allyBehind);
      if (allyAhead) targets.push(allyAhead);
      else if (frontEnemy) targets.push(frontEnemy);
      const damage = Math.floor(ctx.source.getAttack() * 0.5 * ctx.level);

      const logTargets = targets.map(p => p.clone());
      for (const target of targets) target.takeDamage(damage, DamageType.ABILITY);

      return {
        target: logTargets,
        change: `dealt +${damage} damage`,
      };
    },
  }),
  description: (level) =>
    `Faint: Deal ${level * 50}% attack damage to adjacent pets.`,
};
