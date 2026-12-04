import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, GET_EMPTY_ABILITY_RESPONSE, ProcessChange } from "@/lib/pets/ability";

export const Seagull: Readonly<StaticPet> = {
  name: "Seagull",
  sprite: "/sap/Seagull.webp",
  tier: 4,
  baseAttack: 4,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      const perk = ctx.self.pet.getPerk();
      if (!perk) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
      if (ctx.source.pet.getPerk()?.name == perk.name) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.summoned,
        ctx.level
      );
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, [ctx.source.pet], { perk: { type: perk } })
        .response;
    },
  }),
  description: (level: number) =>
    `Friend summoned: Copy this pet's food perk to it. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
