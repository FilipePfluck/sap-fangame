import { AbilityRelation, LimitPeriod, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Seagull: Readonly<StaticPet> = {
  name: "Seagull",
  id: 109,
  sprite: "/sap/Seagull.png",
  tier: 4,
  baseAttack: 4,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Summon, Tag.Perk],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.FRIEND,
    limit: { uses: (level) => level, per: LimitPeriod.Turn },
    fn: (ctx) => {
      const perk = ctx.self.pet.getPerk();
      if (!perk) return [];
      if (ctx.source.pet.getPerk()?.name == perk.name) return [];

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.summoned,
        ctx.level
      );
      if (!hasUses) return [];

      return new ProcessChange(ctx, [ctx.source.pet], { perk: { type: perk } });
    },
  }),
  description: (level: number) =>
    `Friend summoned: Copy this pet's food perk to it. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
