import { AbilityRelation, StaticPet, Tag, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Hedgehog: Readonly<StaticPet> = {
  name: "Hedgehog",
  id: 13,
  sprite: "/sap/Hedgehog.png",
  tier: 2,
  baseAttack: 4,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Hurt],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const targets = ctx.enemyTeam
        ? [...ctx.team.getLiving(), ...ctx.enemyTeam.getLiving()]
        : ctx.team.getLiving();

      return new ProcessChange({
        damage: { value: ctx.level * 2 },
      }, targets, ctx);
    },
  }),
  description: (level: number) =>
    `Faint: Deal ${2 * level} damage to ALL pets.`,
};