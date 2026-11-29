import { AbilityRelation, DamageType, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";

export const Leopard: Readonly<StaticPet> = {
  name: "Leopard",
  sprite: "/sap/leopard.webp",
  tier: 6,
  baseAttack: 10,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined")
      const damage = Math.floor(ctx.self.pet.getAttack() * 0.5);
      const targets = pickN(ctx.enemyTeam.getLiving(), ctx.level);
      const output = targets.map((p) => p.clone());
      for (const target of targets)
        target.takeDamage(damage, ctx.self.pet, DamageType.ABILITY);

      return {
        target: output,
        change: `dealt ${damage} damage`,
      };
    },
  }),
  description: (level: number) =>
    `Start of battle: Deal 50% attack damage to ${numberToText[level]} random enemy.`,
};
