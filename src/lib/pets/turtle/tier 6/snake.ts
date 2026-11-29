import {
  AbilityRelation,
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
    relation: AbilityRelation.FRIENDLY_AHEAD,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined");
      if (ctx.enemyTeam.getLiving().length == 0) return EMPTY_ABILITY_RESPONSE;

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.after_attack,
        TRIGGER_LIMIT
      );
      if (!hasUses) return EMPTY_ABILITY_RESPONSE;

      const enemy = pickRandom(ctx.enemyTeam.getLiving());
      const target = enemy.clone();
      enemy.takeDamage(5 * ctx.level, ctx.self.pet, DamageType.ABILITY);

      return {
        target: [target],
        change: `dealt ${ctx.level * 5}`,
      };
    },
  }),
  description: (level: number) =>
    `Friend ahead attacks: Deal ${5 * level} damage to one random enemy. Works 5 times per battle.`,
};