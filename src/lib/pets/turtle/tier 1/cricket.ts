import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/game/pet";

export const Cricket: Readonly<StaticPet> = {
  name: "Cricket",
  sprite: "/sap/cricket.webp",
  tier: 1,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.sourceIndex == undefined) throw new Error("Expected pet index");

      ctx.team?.pushSummonQueue({
        pet: new PetInstance({
          type: "Zombie Cricket",
          attack: ctx.level,
          health: ctx.level,
        }),
        index: ctx.sourceIndex,
        sourceAttack: ctx.source.getAttack(),
      });

      return {
        target: [],
        change: `queued a ${ctx.level}/${ctx.level} Zombie Cricket summon`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Summon one ${level}/${level} Zombie Cricket.`,
};
