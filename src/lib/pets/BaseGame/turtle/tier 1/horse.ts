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

export const Horse: Readonly<StaticPet> = {
  name: "Horse",
  sprite: "/sap/horse.png",
  tier: 1,
  baseAttack: 2,
  baseHealth: 1,
  isToken: false,
  tags: [Tag.Summon],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      return new ProcessChange(ctx, [ctx.source.pet], {
        stats: { value: [ctx.level, 0], temporary: true },
      }).response;
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${level} attack until next turn.`,
};
