import {
  AbilityRelation,
  AbilityResponse,
  AbilityTeam,
  PetData,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/game/pet";

export const Sheep: Readonly<StaticPet> = {
  name: "Sheep",
  sprite: "/sap/Sheep.webp",
  tier: 3,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.team == undefined) throw new Error("Expected team to be defined");
      if (ctx.sourceIndex == undefined) throw new Error("Expected selfIndex to be defined");
      const ram: Partial<PetData> = {
        type: "Ram",
        attack: 2 * ctx.level,
        health: 2 * ctx.level,
        level: ctx.level,
      }

      for (let i = 0; i < 2; i++)
        ctx.team.pushSummonQueue({
          pet: new PetInstance(ram),
          sourceAttack: ctx.source.getAttack(),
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