import { StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { BattleActions } from "@/lib/game/ability-actions";

export const Cricket: Readonly<StaticPet> = {
  name: "Cricket",
  sprite: "/sap/cricket.webp",
  tier: 1,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    fn: (ctx) => {
      new BattleActions(ctx).summon(
        {
          type: "Zombie Cricket",
          attack: ctx.level,
          health: ctx.level,
          perk: null,
          xp: 0,
          level: 1,
        },
        ctx.selfIndex
      );

      return {
        target: [],
        // TODO - This can lie - need to check if it can summon somehow
        change: `summoned a ${ctx.level}/${ctx.level} Zombie Cricket`,
      };
    },
  }),
  description: (level: number) => `Faint: Summon one ${level}/${level} Zombie Cricket.`
};
