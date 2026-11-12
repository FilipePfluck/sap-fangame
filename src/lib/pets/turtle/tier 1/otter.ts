import {
  EMPTY_ABILITY_RESPONSE,
  PetData,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";

export const Otter: Readonly<StaticPet> = {
  name: "Otter",
  sprite: "/sap/otter.webp",
  tier: 1,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.buy,
    fn: (ctx) => {
      const friends: { pet: PetData; idx: number }[] = [];
      for (let i = 0; i < ctx.board.length; i++) {
        const p = ctx.board[i];
        if (p !== null && i !== ctx.selfIndex) {
          friends.push({ pet: p, idx: i });
        }
      }
      if (friends.length === 0) return EMPTY_ABILITY_RESPONSE;
      const targets = pickN(friends, ctx.level);

      for (const target of targets) {
        target.pet.health += 1;
      }

      return {
        target: targets.map(({ pet }) => pet),
        change: "gave +1 health",
      };
    },
  }),
  description: (level: number) => `Buy: Give ${numberToText[level]} random friend +1 health.`,
};
