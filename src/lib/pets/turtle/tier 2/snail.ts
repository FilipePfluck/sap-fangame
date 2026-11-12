import { EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Snail: Readonly<StaticPet> = {
  name: "Snail",
  sprite: "/sap/snail.webp",
  tier: 2,
  baseAttack: 2,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.end_turn,
    fn: (ctx) => {
      if (ctx.lastBattleResult !== "LOSS") return EMPTY_ABILITY_RESPONSE;
      const targets = ctx.board.slice(0, ctx.selfIndex).filter(p => p != null).slice(-3);
      targets.forEach(target => target.attack += ctx.level);

      return {
        target: targets,
        change: `gave +${ctx.level} attack`,
      };
    },
  }),
  description: (level: number) =>
    `End turn: If you lost last battle, give the three nearest friends ahead +${level} attack.`,
};
