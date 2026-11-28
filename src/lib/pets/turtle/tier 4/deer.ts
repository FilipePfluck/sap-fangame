import { AbilityRelation, PetData, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";
import { ChiliPerk } from "@/lib/perks/tier 5/chili";
import { Bus } from "@/lib/pets/turtle/token/bus";

export const Deer: Readonly<StaticPet> = {
  name: "Deer",
  sprite: "/sap/Deer.webp",
  tier: 4,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const summonData: Partial<PetData> = {
        type: Bus.name,
        attack: Bus.baseAttack * ctx.level,
        health: Bus.baseHealth * ctx.level,
        perk: ChiliPerk,
      }

      ctx.team.pushSummonQueue({
        summoned: new PetInstance(summonData),
        index: ctx.source.index,
        source: ctx.source.pet,
      })

      return {
        target: [],
        change: `attempted to summon ${summonData.attack}/${summonData.health} Bus with Chili`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Summon one ${Bus.baseAttack * level}/${Bus.baseHealth * level} Bus with Chili.`,
};
