import { AbilityRelation, StaticPet, Team, Trigger, Tag } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";
import { getMinimumXpFor } from "@/lib/board/board";
import { ZombieFly } from "@/lib/pets/BaseGame/turtle/token/zombie-fly";

const TRIGGER_LIMIT = 3;

export const Fly: Readonly<StaticPet> = {
  name: "Fly",
  sprite: "/sap/Fly.png",
  tier: 6,
  baseAttack: 4,
  baseHealth: 4,
  isToken: false,
  tags: [Tag.Summon],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.faint,
        TRIGGER_LIMIT
      );
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, [], {
        queuedSummon: {
          reference: {
            summoned: new PetInstance({
              type: "Zombie Fly",
              attack: 4 * ctx.level,
              health: 4 * ctx.level,
              xp: getMinimumXpFor(ctx.level),
            }),
            index: ctx.source.index,
            source: ctx.self.pet,
            waitsForSpace: true,
          },
          team: Team.PLAYER,
        },
      }).response;
    },
  }),
  doesNotActivate: [ZombieFly.name],
  description: (level: number) =>
    `Friend faints: Summon one ${ZombieFly.baseAttack * level}/${ZombieFly.baseHealth * level} Zombie Fly in its place. Works 3 times per turn.`,
};
