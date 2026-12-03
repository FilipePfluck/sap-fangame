import {
  AbilityRelation,
  StaticPet,
  Trigger,
} from "@/lib/types";
import {
  createAbilityMap,
  ProcessChange,
} from "@/lib/pets/ability";

export const Horse: Readonly<StaticPet> = {
  name: "Horse",
  sprite: "/sap/horse.webp",
  tier: 1,
  baseAttack: 2,
  baseHealth: 1,
  isToken: false,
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
