import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";


export const Ox: Readonly<StaticPet> = {
  name: "Ox",
  sprite: "/sap/Ox.png",
  tier: 3,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Perk],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.FRIENDLY_AHEAD,
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.faint,
        ctx.level
      );
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, [ctx.self.pet], {
        stats: { value: [1, 0] },
        perk: { type: MelonPerk },
      }).response;
    },
  }),
  description: (level: number) =>
    `Friend ahead faints: Gain Melon perk and +1 attack. Works ${level} time per turn.`,
};
