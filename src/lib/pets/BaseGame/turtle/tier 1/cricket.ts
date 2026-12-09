import { AbilityRelation, StaticPet, Team, Trigger, Tag } from "@/lib/types";
import {
  createAbilityMap,
  ProcessChange,
} from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";

export const Cricket: Readonly<StaticPet> = {
  name: "Cricket",
  sprite: "/sap/cricket.png",
  tier: 1,
  baseAttack: 1,
  baseHealth: 3,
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
              type: "Zombie Cricket",
              attack: ctx.level,
              health: ctx.level,
            }),
            index: ctx.self.index,
            source: ctx.self.pet,
          },
          team: Team.PLAYER,
        },
      }).response;
    },
  }),
  description: (level: number) =>
    `Faint: Summon one ${level}/${level} Zombie Cricket.`,
};
