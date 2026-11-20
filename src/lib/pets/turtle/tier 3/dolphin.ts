import { AbilityRelation, AbilityTeam, DamageType, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/game/pet";

export const Dolphin: Readonly<StaticPet> = {
  name: "Dolphin",
  sprite: "/sap/dolphin.webp",
  tier: 3,
  baseAttack: 4,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined");
      const targets: PetInstance[] = [];
      for (let i = 0; i < ctx.level; i++) {
        const alive = ctx.enemyTeam.getLiving();
        if (alive.length === 0) break;
        const target = alive.reduce((lowest, p) =>
          p.getHealth() < lowest.getHealth() ? p : lowest
        );
        targets.push(target.clone());
        target.takeDamage(4, DamageType.ABILITY);
      }

      return {
        target: targets,
        change: "dealt 4 damage",
      };
    },
  }),
  description: (level: number) =>
    level > 1
      ? `Start of battle: Deal 4 damage to the lowest health enemy. Triggers ${level} times.`
      : "Start of battle: Deal 4 damage to the lowest health enemy.",
};
