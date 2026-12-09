import {
  AbilityRelation,
  StaticPet,
  Tag,
  Trigger,
} from "@/lib/types";
import {
  createAbilityMap,
  ProcessChange,
} from "@/lib/pets/ability";

export const Hedgehog: Readonly<StaticPet> = {
  name: "Hedgehog",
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

      return new ProcessChange(ctx, targets, {
        damage: { value: ctx.level * 2 },
      }).response;
    },
  }),
  description: (level: number) =>
    `Faint: Deal ${2 * level} damage to ALL pets.`,
};