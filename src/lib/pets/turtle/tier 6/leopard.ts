import { StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { livingPets } from "@/lib/utils/combat";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";
import { BattleActions } from "@/lib/game/ability-actions";
import { LOG_LEVEL, LOGGING } from "@/lib/game/rules";
import { PetInstance } from "@/lib/game/pet";

export const Leopard: Readonly<StaticPet> = {
  name: "Leopard",
  sprite: "/sap/leopard.webp",
  tier: 6,
  baseAttack: 10,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    fn: (ctx) => {
      const actions = new BattleActions(ctx);
      const targets = pickN(livingPets(ctx.enemyTeam), ctx.level);
      const damage = Math.floor(ctx.self.attack * 0.5);

      if (LOGGING === LOG_LEVEL.VERBOSE)
        console.log(
          `Leopard deals ${damage} damage to ${targets.map((p) => new PetInstance(p).toString()).join(", ")}`
        );

      for (const target of pickN(targets, ctx.level)) {
        actions.dealAbilityDamage(target, damage);
      }
    },
  }),
  description: (level: number) =>
    `Start of battle: Deal 50% attack damage to ${numberToText[level]} random enemy.`,
};
