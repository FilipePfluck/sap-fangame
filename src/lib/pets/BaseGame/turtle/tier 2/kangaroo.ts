import {
  AbilityRelation,
  StaticPet,
  Trigger,
} from "@/lib/types";
import {
  createAbilityMap,
  ProcessChange,
} from "@/lib/pets/ability";

export const Kangaroo: Readonly<StaticPet> = {
  name: "Kangaroo",
  sprite: "/sap/Kangaroo.webp",
  tier: 2,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.after_attack,
    relation: AbilityRelation.FRIENDLY_AHEAD,
    fn: (ctx) => {
      return new ProcessChange(ctx, [ctx.self.pet], {
        stats: { value: [ctx.level, ctx.level] },
      }).response;
    },
  }),
  description: (level: number) =>
    `Friend ahead attacks: Gain +${level} attack and +${level} health.`,
};