import {
  AbilityRelation,
  AbilityResponse,
  PetData,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";
import { getMinimumXpFor } from "@/lib/game/board";

export const Sheep: Readonly<StaticPet> = {
  name: "Sheep",
  sprite: "/sap/Sheep.webp",
  tier: 3,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {

      if (ctx.sourceIndex == undefined) throw new Error("Expected selfIndex to be defined");
      const ram: Partial<PetData> = {
        type: "Ram",
        attack: 2 * ctx.level,
        health: 2 * ctx.level,
        xp: getMinimumXpFor(ctx.level),
      }

      for (let i = 0; i < 2; i++)
        ctx.team.pushSummonQueue({
          summoned: new PetInstance(ram),
          source: ctx.source,
          index: ctx.sourceIndex,
        })

      return {
        target: [],
        change: `summoned two ${ctx.level * 2}/${ctx.level * 2} Rams`,
      } as AbilityResponse;
    },
  }),
  description: (level: number) =>
    `Faint: Summon two ${2 * level}/${2 * level} Rams.`,
};