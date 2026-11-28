import {
  AbilityRelation,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Bison: Readonly<StaticPet> = {
  name: "Bison",
  sprite: "/sap/bison.webp",
  tier: 4,
  baseAttack: 4,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.end_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const firstBison = ctx.team
        ?.getLiving()
        .filter((p) => p.getType() === "Bison")[0];

      if (!firstBison) return EMPTY_ABILITY_RESPONSE;
      if (firstBison.getId() !== ctx.self.pet.getId())
        return EMPTY_ABILITY_RESPONSE;

      const hasLevel3Friend = ctx.team
        ?.getOther(ctx.self.pet)
        .some((p) => p.getLevel() === 3);
      if (!hasLevel3Friend) return EMPTY_ABILITY_RESPONSE;

      const target = [ctx.self.pet.clone()];
      ctx.self.pet.addStats([2 * ctx.level, 2 * ctx.level]);

      return {
        target,
        change: `gained ${ctx.level * 2}/${ctx.level * 2}`,
      };
    },
  }),
  description: (level: number) =>
    `End turn: If this has a level 3 friend, gain +${2 * level} attack and +${2 * level} health. Works for 1 Bison.`,
};
