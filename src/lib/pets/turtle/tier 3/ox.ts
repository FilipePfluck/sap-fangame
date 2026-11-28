import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { createAbilityMap } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 1;

export const Ox: Readonly<StaticPet> = {
  name: "Ox",
  sprite: "/sap/Ox.webp",
  tier: 3,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.FRIENDLY_AHEAD,
    fn: (ctx) => {
      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.faint,
        TRIGGER_LIMIT
      );

      if (!hasUses) return EMPTY_ABILITY_RESPONSE;
      const logTarget = [ctx.self.pet.clone()];

      ctx.self.pet.addAttack(1);
      ctx.self.pet.setPerk(MelonPerk);

      return {
        target: logTarget,
        change: `gained +1 attack and Melon`,
      };
    },
  }),
  description: (level: number) =>
    `Friend ahead faints: Gain Melon perk and +1 attack. Works ${level} time per turn.`,
};
