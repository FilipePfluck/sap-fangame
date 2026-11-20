import {
  AbilityRelation, AbilityTeam,
  DamageType,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";

export const Blowfish: Readonly<StaticPet> = {
  name: "Blowfish",
  sprite: "/sap/Blowfish.png",
  tier: 4,
  baseAttack: 3,
  baseHealth: 6,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined");
      const enemy = pickRandom(ctx.enemyTeam.getLiving());
      if (!enemy) return EMPTY_ABILITY_RESPONSE;
      const enemyLog = enemy.clone();
      enemy.takeDamage(3 * ctx.level, DamageType.ABILITY);

      return {
        target: [enemyLog],
        change: `dealt ${ctx.level * 3} damage`,
      };
    },
  }),
  description: (level: number) =>
    `Hurt: Deal ${3 * level} damage to one random enemy.`,
};