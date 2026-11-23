import {
  AbilityRelation,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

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
      if (ctx.sourceIndex == undefined) throw new Error("Expected sourceIndex to be defined");
      const target = ctx.team.get(ctx.sourceIndex);
      if (!target || target.getHealth() <= 0) return EMPTY_ABILITY_RESPONSE;

      target.addTempAttack(ctx.level);

      return {
        target: [target],
        change: `gave +${ctx.level} temporary attack`,
      };
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${level} attack until next turn.`,
};
