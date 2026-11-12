import { PetData, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";
import { LOG_LEVEL, LOGGING } from "@/lib/game/rules";
import { PetInstance } from "@/lib/game/pet";

export const Fish: Readonly<StaticPet> = {
  name: "Fish",
  sprite: "/sap/fish.webp",
  tier: 1,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.level_up,
    // ctx.level is the OLD level (before level-up) — see fireShopAbility call sites.
    // lvl1 fish levels up → ctx.level=1 → +1/+1 to 2 friends
    // lvl2 fish levels up → ctx.level=2 → +2/+2 to 2 friends
    fn: (ctx) => {
      const friends: { pet: PetData; idx: number }[] = [];
      for (let i = 0; i < ctx.board.length; i++) {
        const p = ctx.board[i];
        if (p !== null && i !== ctx.selfIndex) {
          friends.push({ pet: p, idx: i });
        }
      }
      const targets = pickN(friends, 2);
      for (const { pet, idx } of targets) {
        ctx.board[idx] = {
          ...pet,
          attack: pet.attack + ctx.level,
          health: pet.health + ctx.level,
        };
      }

      return {
        target: targets.map(({ pet }) => pet),
        change: `gave +${ctx.level}/+${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    level >= 3
      ? "No ability."
      : `Level up: Give two friends +${level} attack and +${level} health.`,
};
