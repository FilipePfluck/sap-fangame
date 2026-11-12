import { StaticPet, Trigger } from "@/lib/types";
import { livingPets } from "@/lib/utils/combat";
import { createAbilityMap } from "@/lib/pets/ability";
import { BattleActions } from "@/lib/game/ability-actions";

export const Hedgehog: Readonly<StaticPet> = {
  name: "Hedgehog",
  sprite: "/sap/Hedgehog.webp",
  tier: 2,
  baseAttack: 4,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    fn: (ctx) => {
      const actions = new BattleActions(ctx);
      const targets = livingPets([...ctx.team, ...ctx.enemyTeam]);
      for (const pet of targets) actions.dealAbilityDamage(pet, 2 * ctx.level);

      return {
        target: targets,
        change: `dealt +${2 * ctx.level} damage`,
      };
    },
  }),
  description: (level: number) => `Faint: Deal ${2 * level} damage to ALL pets.`,
};