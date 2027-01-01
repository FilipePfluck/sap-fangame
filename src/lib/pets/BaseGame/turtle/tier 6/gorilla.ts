import { AbilityRelation, LimitPeriod, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { CoconutPerk } from "@/lib/perks/tier 7/coconut";

export const Gorilla: Readonly<StaticPet> = {
  name: "Gorilla",
  id: 55,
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
    limit: { uses: (level) => level, per: LimitPeriod.Turn },
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(Trigger.hurt, ctx.level)
      if (!hasUses) return [];

      return new ProcessChange({
        perk: { type: CoconutPerk },
      }, [ctx.self.pet], ctx);
    },
  }),
  description: (level: number) =>
    `Hurt: Gain Coconut. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
