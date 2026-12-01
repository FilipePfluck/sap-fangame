import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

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
      const perk = ctx.source.pet.getPerk();
      if (!perk || ctx.source.pet.getPerk()?.name === perk.name)
        return EMPTY_ABILITY_RESPONSE;
      if (ctx.source.pet.logAndVerifyAbilityLimit(Trigger.summoned, ctx.level))
        return EMPTY_ABILITY_RESPONSE;

      ctx.source.pet.setPerk(perk);

      return {
        targets: [ctx.source.pet],
        change: `gave ${perk.name}`
      };
    },
  }),
  description: (level: number) =>
    `Friend summoned: Copy this pet's food perk to it. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
