import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/game/pet";
import { ZombieFly } from "@/lib/pets/turtle/token/zombie-fly";
import { getMinimumXpFor } from "@/lib/game/board";

const TRIGGER_LIMIT = 3;

export const Fly: Readonly<StaticPet> = {
  name: "Fly",
  sprite: "/sap/Fly.png",
  tier: 6,
  baseAttack: 4,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      if (ctx.sourceIndex == undefined)
        throw new Error("Expected sourceIndex to be defined");
      if (ctx.source.logAndVerifyAbilityLimit(Trigger.faint, TRIGGER_LIMIT))
        return EMPTY_ABILITY_RESPONSE;

      const zombieFly = new PetInstance({
        type: "Zombie Fly",
        attack: ctx.level * 4,
        health: ctx.level * 4,
        xp: getMinimumXpFor(ctx.level),
      });

      ctx.team.pushSummonQueue({
        index: ctx.sourceIndex,
        pet: zombieFly,
        sourceAttack: ctx.self.getAttack(),
        skipsFriendSummoned: false,
      });


      return {
        target: [],
        change: `summoned ${ctx.level * 4}/${ctx.level * 4} Zombie Fly`,
      };
    },
  }),
  doesNotActivate: [ZombieFly.name],
  description: (level: number) =>
    `Friend faints: Summon one ${ZombieFly.baseAttack * level}/${ZombieFly.baseHealth * level} Zombie Fly in its place. Works 3 times per turn.`,
};
