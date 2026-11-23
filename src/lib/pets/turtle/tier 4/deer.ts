import { AbilityRelation, PetData, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/game/pet";
import { ChiliPerk } from "@/lib/perks/chili";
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

      if (ctx.sourceIndex == undefined) throw new Error("Expected selfIndex to be defined");

      const summonData: Partial<PetData> = {
        type: Bus.name,
        attack: Bus.baseAttack * ctx.level,
        health: Bus.baseHealth * ctx.level,
        perk: ChiliPerk,
      }

      ctx.team.pushSummonQueue({
        pet: new PetInstance(summonData),
        index: ctx.sourceIndex,
        sourceAttack: ctx.source.getAttack(),
        skipsFriendSummoned: false,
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
