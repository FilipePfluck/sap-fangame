import { AbilityRelation, LimitPeriod, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

const SHOP_EXPERIENCE = 1;
const BATTLE_EXPERIENCE = 3;

export const Alpaca: Readonly<StaticPet> = {
  name: "Alpaca",
  id: 121,
  sprite: "/sap/Alpaca.png",
  tier: 6,
  baseAttack: 3,
  baseHealth: 7,
  isToken: false,
  tags: [Tag.Summon, Tag.LevelUp],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.FRIEND,
    limit: { uses: (level) => level, per: LimitPeriod.Turn },
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.summoned,
        ctx.level
      );
      if (!hasUses) return [];

      return new ProcessChange(
        {
          xp: ctx.inShop ? SHOP_EXPERIENCE : BATTLE_EXPERIENCE,
        },
        [ctx.source.pet],
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${SHOP_EXPERIENCE} experience. Tripled in battle. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
