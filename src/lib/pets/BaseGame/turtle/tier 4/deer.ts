import { AbilityRelation, StaticPet, Team, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";
import { ChiliPerk } from "@/lib/perks/tier 5/chili";
import { Bus } from "@/lib/pets";

export const Deer: Readonly<StaticPet> = {
  name: "Deer",
  id: 33,
  sprite: "/sap/Deer.png",
  tier: 4,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Summon],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(ctx, [], {
        queuedSummon: {
          reference: {
            summoned: new PetInstance({
              type: Bus.name,
              attack: Bus.baseAttack * ctx.level,
              health: Bus.baseHealth * ctx.level,
              perk: ChiliPerk,
            }),
            index: ctx.source.index,
            source: ctx.source.pet,
          },
          team: Team.PLAYER,
        },
      });
    },
  }),
  description: (level: number) =>
    `Faint: Summon one ${Bus.baseAttack * level}/${Bus.baseHealth * level} Bus with Chili.`,
};
