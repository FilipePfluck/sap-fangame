import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

const SHOP_EXPERIENCE = 1;
const BATTLE_EXPERIENCE = 3;

export const Alpaca: Readonly<StaticPet> = {
  name: "Alpaca",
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
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.summoned,
        ctx.level
      );
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, [ctx.source.pet], {
        xp: ctx.inShop ? SHOP_EXPERIENCE : BATTLE_EXPERIENCE,
      }).response;
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${SHOP_EXPERIENCE} experience. Tripled in battle. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
