import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";
import { CoconutPerk } from "@/lib/perks/tier 7/coconut";

export const Gorilla: Readonly<StaticPet> = {
  name: "Gorilla",
  sprite: "/sap/Gorilla.png",
  tier: 6,
  baseAttack: 7,
  baseHealth: 10,
  isToken: false,
  tags: [Tag.Hurt],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(Trigger.hurt, ctx.level)
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, [ctx.self.pet], {
        perk: { type: CoconutPerk },
      }).response;
    },
  }),
  description: (level: number) =>
    `Hurt: Gain Coconut. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
