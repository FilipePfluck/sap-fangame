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
      if (ctx.source == undefined) throw new Error("Expected sourceIndex to be defined");
      const logTarget = [ctx.source.pet.clone()];
      ctx.source.pet.addTempAttack(ctx.level);

      return {
        target: logTarget,
        change: `gave +${ctx.level} temporary attack`,
      };
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${level} attack until next turn.`,
};
