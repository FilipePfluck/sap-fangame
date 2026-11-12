import { EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { removeHealth } from "@/lib/utils/combat";
import {
  createAbilityMap,
  getTriggerCount,
  incrementTriggerCount,
} from "@/lib/pets/ability";

const FRIENDS_HURT_PER_ACTIVATION = 4;

export const Wolverine: Readonly<StaticPet> = {
  name: "Wolverine",
  sprite: "/sap/Wolverine.webp",
  tier: 6,
  baseAttack: 5,
  baseHealth: 7,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.friend_hurt,
    fn: (ctx) => {
      // Every hurt counts, including several on the same friend. Only a Tiger
      // repeat skips counting: it replays the hurt that was just counted.
      const friendsHurt = ctx.isRepeat
        ? getTriggerCount(ctx.self, Trigger.friend_hurt)
        : incrementTriggerCount(ctx.self, Trigger.friend_hurt);
      if (friendsHurt % FRIENDS_HURT_PER_ACTIVATION !== 0) return EMPTY_ABILITY_RESPONSE;

      const targets = ctx.enemyTeam.filter(enemy => enemy !== null);
      for (const enemy of targets) removeHealth(enemy, 3 * ctx.level);

      return {
        target: targets,
        change: `removed ${3 * ctx.level} health`
      }
    },
  }),
  description: (level: number) =>
    `Four friends hurt: Remove ${3 * level} health from all enemies.`,
};
