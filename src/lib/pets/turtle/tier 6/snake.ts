import {
  AbilityRelation, AbilityTeam,
  DamageType,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 5;

export const Snake: Readonly<StaticPet> = {
  name: "Snake",
  sprite: "/sap/Snake.webp",
  tier: 6,
  baseAttack: 8,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.after_attack,
    source: { relation: AbilityRelation.AHEAD, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (
        ctx.source.logAndVerifyAbilityLimit(
          Trigger.friend_ahead_attacks,
          TRIGGER_LIMIT
        )
      )
        return EMPTY_ABILITY_RESPONSE;

      const enemy = pickRandom(ctx.enemyTeam.getLiving());
      const target = enemy.clone();
      enemy.takeDamage(5 * ctx.level, DamageType.ABILITY);

      return {
        target: [target],
        change: `dealt ${ctx.level * 5}`,
      };
    },
  }),
  description: (level: number) =>
    `Friend ahead attacks: Deal ${5 * level} damage to one random enemy. Works 5 times per battle.`,
};