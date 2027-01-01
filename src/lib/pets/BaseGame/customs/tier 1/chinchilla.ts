import {
  Tag,
  type StaticPet,
  Trigger,
  AbilityRelation,
  Team,
} from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";

export const Chinchilla: Readonly<StaticPet> = {
  name: "Chinchilla",
  id: 69,
  sprite: "/sap/Chinchilla.png",
  tier: 1,
  baseAttack: 2,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Cycle, Tag.Gold],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.sell,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(
        {
          queuedSummon: {
            reference: {
              summoned: new PetInstance({
                type: "Loyal Chinchilla",
                attack: 2 * ctx.level,
                health: 2 * ctx.level,
              }),
              index: ctx.self.index,
              source: ctx.self.pet,
            },
            team: Team.PLAYER,
          },
        },
        [],
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Sell: Summon a ${2 * level}/${2 * level} Loyal Chinchilla`,
};
