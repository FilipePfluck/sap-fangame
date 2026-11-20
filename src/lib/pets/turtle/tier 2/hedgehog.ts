import {
  AbilityRelation,
  AbilityTeam,
  DamageType,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Hedgehog: Readonly<StaticPet> = {
  name: "Hedgehog",
  sprite: "/sap/Hedgehog.webp",
  tier: 2,
  baseAttack: 4,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if(ctx.team == undefined) throw new Error("Expected player team");
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team");

      const targets = [...ctx.team.getLiving(), ...ctx.enemyTeam.getLiving()]
      const logTargets = targets.map(p => p.clone());
      for (const target of targets) target.takeDamage(2 * ctx.level, DamageType.ABILITY);

      return {
        target: logTargets,
        change: `dealt +${2 * ctx.level} damage`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Deal ${2 * level} damage to ALL pets.`,
};