import {
  AbilityRelation,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Team,
  Trigger,
} from "@/lib/types";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";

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
      const attack = Math.floor(ctx.self.pet.getAttack() * 0.5);
      if (attack == 0) return EMPTY_ABILITY_RESPONSE;

      for (let i = 0; i < ctx.level; i++) {
        const pet = new PetInstance({ type: "Chick", attack, health: 1 });
        ctx.team.pushSummonQueue({
          summoned: pet,
          source: ctx.self.pet,
          index: ctx.self.index,
        });
      }

      return {
        target: [],
        change: `queued ${ctx.level} ${attack}/1 Chick summon(s) for ${Team[ctx.team.getTeam()]}`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Summon ${numberToText[level]} ${level === 1 ? "Chick" : "Chicks"} with 1 health and 50% attack of this.`,
};