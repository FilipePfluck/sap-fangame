import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

const FRIENDS_HURT_PER_ACTIVATION = 4;
// Modulus goes from 0 - MAX_VALUE - 1; we want to count from 1 to MAX_VALUE
const OFFSET = 1;

export const Wolverine: Readonly<StaticPet> = {
  name: "Wolverine",
  sprite: "/sap/Wolverine.webp",
  tier: 6,
  baseAttack: 5,
  baseHealth: 7,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      // Every hurt counts, including several on the same friend. Only a Tiger
      // repeat skips counting: it replays the hurt that was just counted.
      const friendsHurt = ctx.externallyActivated
        ? ctx.self.pet.getAbilityActivation(Trigger.hurt)
        : ctx.self.pet.logAbilityActivated(Trigger.hurt);

      const counter = (friendsHurt % FRIENDS_HURT_PER_ACTIVATION) + OFFSET;
      if (counter != FRIENDS_HURT_PER_ACTIVATION)
        return { target: [], change: `Progressed to ${counter}/${FRIENDS_HURT_PER_ACTIVATION}` };

      // If hurt in shop, the triggers increment but the enemy does not exist
      if (ctx.enemyTeam == undefined) return EMPTY_ABILITY_RESPONSE;

      const targets = ctx.enemyTeam.getLiving();
      const logTargets = targets.map((p) => p.clone());
      for (const enemy of targets) enemy.removeHealth(3 * ctx.level);

      return {
        target: logTargets,
        change: `removed ${3 * ctx.level} health`,
      };
    },
  }),
  description: (level: number) =>
    `Four friends hurt: Remove ${3 * level} health from all enemies.`,
};
