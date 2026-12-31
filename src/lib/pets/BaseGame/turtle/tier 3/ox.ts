import { AbilityRelation, LimitPeriod, StaticPet, Trigger, Tag } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";


export const Ox: Readonly<StaticPet> = {
  name: "Ox",
  id: 28,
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
    limit: { uses: (level) => level, per: LimitPeriod.Turn },
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.faint,
        ctx.level
      );
      if (!hasUses) return [];

      return new ProcessChange(ctx, [ctx.self.pet], {
        stats: { value: [1, 0] },
        perk: { type: MelonPerk },
      });
    },
  }),
  description: (level: number) =>
    `Friend ahead faints: Gain Melon perk and +1 attack. Works ${level} time per turn.`,
};
