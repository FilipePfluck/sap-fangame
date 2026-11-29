import { AbilityRelation, DamageType, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";

export const Crocodile: Readonly<StaticPet> = {
  name: "Crocodile",
  sprite: "/sap/crocodile.webp",
  tier: 5,
  baseAttack: 8,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined");

      const targets: PetInstance[] = [];
      for (let i = 0; i < ctx.level; i++) {
        const target = ctx.enemyTeam.back()[0];
        if (!target) break;
        targets.push(target.clone());
        target.takeDamage(8, ctx.self.pet, DamageType.ABILITY);
      }

      return {
        target: targets,
        change: "dealt 8 damage",
      };
    },
  }),
  description: (level: number) =>
    level > 1
      ? `Start of battle: Deal 8 damage to the last enemy. Triggers ${level} times.`
      : "Start of battle: Deal 8 damage to the last enemy.",
};
