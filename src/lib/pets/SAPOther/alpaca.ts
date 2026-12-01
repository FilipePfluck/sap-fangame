import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

const SHOP_EXPERIENCE = 1;
const BATTLE_EXPERIENCE = 3;

export const Alpaca: Readonly<StaticPet> = {
  name: "Alpaca",
  sprite: "/sap/Alpaca.webp",
  tier: 6,
  baseAttack: 3,
  baseHealth: 7,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.summoned,
        ctx.level
      );
      if (!hasUses) return EMPTY_ABILITY_RESPONSE;

      const target = [ctx.source.pet.clone()];
      ctx.source.pet.addXp(ctx.inShop ? SHOP_EXPERIENCE : BATTLE_EXPERIENCE);

      return {
        targets: target,
        change: `gave +${ctx.inShop ? SHOP_EXPERIENCE : BATTLE_EXPERIENCE} experience`
      }
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${SHOP_EXPERIENCE} experience. Tripled in battle. Works ${level} ${level === 1 ? "time" : "times"} per turn.`,
};
