import { AbilityRelation, StaticPet, Team, Trigger, Tag } from "@/lib/types";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/pets/pet";

export const Rooster: Readonly<StaticPet> = {
  name: "Rooster",
  id: 46,
  sprite: "/sap/Rooster.png",
  tier: 5,
  baseAttack: 6,
  baseHealth: 4,
  isToken: false,
  tags: [Tag.Summon],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const attack = Math.floor(ctx.self.pet.getAttack() * 0.5);
      if (attack == 0) return [];

      return new ProcessChange({
        queuedSummon: {
          reference: {
            summoned: new PetInstance({
              type: "Chick",
              attack,
              health: 1,
            }),
            index: ctx.self.index,
            source: ctx.self.pet,
          },
          team: Team.PLAYER,
          quantity: ctx.level,
        },
      }, [], ctx);
    },
  }),
  description: (level: number) =>
    `Faint: Summon ${numberToText[level]} ${level === 1 ? "Chick" : "Chicks"} with 1 health and 50% attack of this.`,
};