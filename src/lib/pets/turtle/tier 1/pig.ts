import { StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { ShopActions } from "@/lib/game/ability-actions";
import { LOG_LEVEL, LOGGING } from "@/lib/game/rules";

export const Pig: Readonly<StaticPet> = {
  name: "Pig",
  sprite: "/sap/pig.webp",
  tier: 1,
  baseAttack: 4,
  baseHealth: 1,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    fn: (ctx) => {
      new ShopActions(ctx).goldGain(ctx.level);

      return {
        target: [],
        change: `gave +${ctx.level} gold`,
      };
    },
  }),
  description: (level: number) => `Sell: Gain +${level} gold.`,
};
