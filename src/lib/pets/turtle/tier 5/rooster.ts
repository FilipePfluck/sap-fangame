import {
  AbilityRelation,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/game/pet";

export const Rooster: Readonly<StaticPet> = {
  name: "Rooster",
  sprite: "/sap/Rooster.webp",
  tier: 5,
  baseAttack: 6,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {

      if (ctx.sourceIndex == undefined) throw new Error("Expected index to be defined");
      const attack = Math.floor(ctx.source.getAttack() * 0.5);
      if (attack == 0) return EMPTY_ABILITY_RESPONSE;

      for (let i = 0; i < ctx.level; i++) {
        const pet = new PetInstance({ type: "Chick", attack, health: 1 });
        ctx.team.pushSummonQueue({
          pet,
          sourceAttack: ctx.source.getAttack(),
          index: ctx.sourceIndex,
          skipsFriendSummoned: false,
        });
      }

      return {
        target: [],
        change: `attempted to summon ${ctx.level} ${attack}/1 Chick(s)`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Summon ${numberToText[level]} ${level === 1 ? "Chick" : "Chicks"} with 1 health and 50% attack of this.`,
};