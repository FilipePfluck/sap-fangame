import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { createPet } from "@/lib/game/pet";
import { BattleActions } from "@/lib/game/ability-actions";
import { ZombieFly } from "@/lib/pets/turtle/token/zombie-fly";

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
    source: { relation: AbilityRelation.FRIEND, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (
        ctx.source.logAndVerifyAbilityLimit(Trigger.friend_faints, TRIGGER_LIMIT)
      )
        return EMPTY_ABILITY_RESPONSE;

      const zombieFly = createPet(ZombieFly);
      zombieFly.attack *= ctx.level;
      zombieFly.health *= ctx.level;

      new BattleActions(ctx).summon(
        zombieFly,
        ctx.faintedIndex ?? ctx.sourceIndex
      );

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
