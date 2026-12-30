import { AbilityRelation, StaticPet, Team, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";
import { getMinimumXpFor } from "@/lib/board/board";

export const Sheep: Readonly<StaticPet> = {
  name: "Sheep",
  id: 30,
  sprite: "/sap/Sheep.png",
  tier: 3,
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
              type: "Ram",
              attack: 2 * ctx.level,
              health: 2 * ctx.level,
              xp: getMinimumXpFor(ctx.level),
            }),
            source: ctx.source.pet,
            index: ctx.source.index,
          },
          team: Team.PLAYER,
          quantity: 2,
        },
      });
    },
  }),
  description: (level: number) =>
    `Faint: Summon two ${2 * level}/${2 * level} Rams.`,
};