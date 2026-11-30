import { AbilityRelation, StaticPet, Team, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";

export const Cricket: Readonly<StaticPet> = {
  name: "Cricket",
  sprite: "/sap/cricket.webp",
  tier: 1,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      ctx.team?.pushSummonQueue({
        summoned: new PetInstance({
          type: "Zombie Cricket",
          attack: ctx.level,
          health: ctx.level,
        }),
        index: ctx.self.index,
        source: ctx.self.pet,
      });

      return {
        target: [],
        change: `queued a ${ctx.level}/${ctx.level} Zombie Cricket summon for ${Team[ctx.team.getTeam()]}`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Summon one ${level}/${level} Zombie Cricket.`,
};
