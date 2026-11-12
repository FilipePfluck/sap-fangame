import {
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Bison: Readonly<StaticPet> = {
  name: "Bison",
  sprite: "/sap/bison.webp",
  tier: 4,
  baseAttack: 4,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.end_turn,
    fn: (ctx) => {
      const firstBisonIndex = ctx.board.findIndex((p) => p?.type === "Bison");
      if (ctx.selfIndex !== firstBisonIndex) return EMPTY_ABILITY_RESPONSE;
      const hasLevel3Friend = ctx.board.some(
        (p, i) => p !== null && i !== ctx.selfIndex && p.level === 3
      );
      if (!hasLevel3Friend) return EMPTY_ABILITY_RESPONSE;
      ctx.self.attack += 2 * ctx.level;
      ctx.self.health += 2 * ctx.level;

      return {
        target: [ctx.self],
        change: `gained ${ctx.level * 2}/${ctx.level * 2}`,
      };
    },
  }),
  description: (level: number) =>
    `End turn: If this has a level 3 friend, gain +${2 * level} attack and +${2 * level} health. Works for 1 Bison.`,
};
