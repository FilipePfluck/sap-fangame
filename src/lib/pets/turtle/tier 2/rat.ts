import {
  AbilityRelation,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";
import { createPet, PetInstance } from "@/lib/game/pet";
import { BattleActions } from "@/lib/game/ability-actions";
import { DirtyRat } from "@/lib/pets/turtle/token/dirty-rat";

export const Rat: Readonly<StaticPet> = {
  name: "Rat",
  sprite: "/sap/Rat.png",
  tier: 2,
  baseAttack: 3,
  baseHealth: 6,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) return EMPTY_ABILITY_RESPONSE;
      for (let i = 0; i < ctx.level; i++) {
        ctx.enemyTeam.pushSummonQueue({
          pet: new PetInstance({ type: "Dirty Rat", attack: 1, health: 1 }),
          sourceAttack: ctx.self.getAttack(),
          index: 0,
          skipsFriendSummoned: true,
        });
      }

      return {
        target: [],
        change: `attempted to summon ${ctx.level} Dirty Rats`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Summon ${numberToText[level]} 1/1 Dirty Rat${level === 1 ? "" : "s"} up front for the opponent. Doesn't trigger any summon abilities.`,
};
