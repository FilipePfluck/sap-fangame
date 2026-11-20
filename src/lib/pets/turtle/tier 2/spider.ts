import {
  AbilityRelation,
  AbilityTeam,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";
import { getMinimumXpFor } from "@/lib/game/board";
import { BattleActions } from "@/lib/game/ability-actions";

const SUMMONED_TIER = 3;

export const Spider: Readonly<StaticPet> = {
  name: "Spider",
  sprite: "/sap/Spider.webp",
  tier: 2,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const pool = Object.values(ctx.petRegistry).filter(
        (pet) => pet.tier === SUMMONED_TIER && !pet.isToken
      );
      if (pool.length === 0) return EMPTY_ABILITY_RESPONSE;

      const summonType = pickRandom(pool).name;
      new BattleActions(ctx).summon(
        {
          type: summonType,
          attack: 2 * ctx.level,
          health: 2 * ctx.level,
          perk: null,
          xp: getMinimumXpFor(ctx.level),
          level: ctx.level,
        },
        ctx.selfIndex
      );

      return {
        target: [],
        change: `summoned a ${ctx.level * 2}/${ctx.level * 2} ${summonType}`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Summon one level ${level} tier ${SUMMONED_TIER} pet as a ${2 * level}/${2 * level}.`,
};
