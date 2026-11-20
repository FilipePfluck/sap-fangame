import {
  AbilityRelation,
  AbilityTeam,
  EMPTY_ABILITY_RESPONSE,
  PetData,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/game/pet";
import { getMinimumXpFor } from "@/lib/game/board";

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
      if (ctx.team == undefined) throw new Error("Expected team to be defined");
      if (ctx.sourceIndex == undefined) throw new Error("Expected selfIndex to be defined");
      const pack = Object.values(ctx.team.getPetRegistry());
      const pool = pack.filter((p) => p.tier == SUMMONED_TIER && !p.isToken);
      if (pool.length === 0) return EMPTY_ABILITY_RESPONSE;

      const summonData: Partial<PetData> = {
        type: pickRandom(pool).name,
        attack: 2 * ctx.level,
        health: 2 * ctx.level,
        xp: getMinimumXpFor(ctx.level),
        level: ctx.level,
      }

      ctx.team.pushSummonQueue({
        pet: new PetInstance(summonData),
        index: ctx.sourceIndex,
        sourceAttack: ctx.source.getAttack(),
      })

      return {
        target: [],
        change: `attempted to summon a ${summonData.attack}/${summonData.health} ${summonData.type}`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Summon one level ${level} tier ${SUMMONED_TIER} pet as a ${2 * level}/${2 * level}.`,
};
