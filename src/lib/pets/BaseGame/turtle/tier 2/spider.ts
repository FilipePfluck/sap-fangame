import {
  AbilityRelation,
  StaticPet,
  Tag,
  Team,
  Trigger,
} from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";
import { getMinimumXpFor } from "@/lib/board/board";

const SUMMONED_TIER = 3;

export const Spider: Readonly<StaticPet> = {
  name: "Spider",
  sprite: "/sap/Spider.png",
  tier: 2,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Summon],
  superTags: 2,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const pack = Object.values(ctx.team.getPetRegistry());
      const pool = pack.filter((p) => p.tier == SUMMONED_TIER && !p.isToken);

      return new ProcessChange(ctx, [], {
        queuedSummon: {
          reference: {
            summoned: new PetInstance({
              type: pickRandom(pool).name,
              attack: 2 * ctx.level,
              health: 2 * ctx.level,
              xp: getMinimumXpFor(ctx.level),
            }),
            index: ctx.source.index,
            source: ctx.source.pet,
          },
          team: Team.PLAYER,
        },
      }).response;
    },
  }),
  description: (level: number) =>
    `Faint: Summon one level ${level} tier ${SUMMONED_TIER} pet as a ${2 * level}/${2 * level}.`,
};
