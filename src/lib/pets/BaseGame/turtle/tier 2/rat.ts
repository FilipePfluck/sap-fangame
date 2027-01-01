import { AbilityRelation, StaticPet, Team, Trigger, Tag } from "@/lib/types";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";

export const Rat: Readonly<StaticPet> = {
  name: "Rat",
  id: 16,
  sprite: "/sap/Rat.png",
  tier: 2,
  baseAttack: 3,
  baseHealth: 6,
  isToken: false,
  tags: [Tag.Hurt],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange({
        queuedSummon: {
          reference: {
            summoned: new PetInstance({
              type: "Dirty Rat",
              attack: 1,
              health: 1,
            }),
            source: ctx.self.pet,
            index: 0,
            skipsFriendSummoned: true,
          },
          team: Team.ENEMY,
          quantity: ctx.level,
        },
      }, [], ctx);
    },
  }),
  description: (level: number) =>
    `Faint: Summon ${numberToText[level]} 1/1 Dirty Rat${level === 1 ? "" : "s"} up front for the opponent. Doesn't trigger any summon abilities.`,
};
