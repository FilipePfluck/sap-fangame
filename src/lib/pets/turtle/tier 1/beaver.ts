import { AbilityResponse, PetData, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";
import { LOG_LEVEL, LOGGING } from "@/lib/game/rules";
import { PetInstance } from "@/lib/game/pet";

export const Beaver: Readonly<StaticPet> = {
  name: "Beaver",
  sprite: "/sap/beaver.webp",
  tier: 1,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    fn: (ctx) => {
      const friends: { pet: PetData; idx: number }[] = [];
      // TODO - Look into cleaning this up.  This seems unusually complicated.
      for (let i = 0; i < ctx.board.length; i++) {
        const p = ctx.board[i];
        if (p !== null && i !== ctx.selfIndex) {
          friends.push({ pet: p, idx: i });
        }
      }
      const targets = pickN(friends, 2);

      for (const { pet, idx } of targets) {
        ctx.board[idx] = { ...pet, attack: pet.attack + ctx.level };
      }

      return {
        target: targets.map(({ pet }) => pet),
        change: `gave +${ctx.level} attack`,
      };
    },
  }),
  description: (level: number) => `Sell: Give two random friends +${level} attack.`,
};
