import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Turkey: Readonly<StaticPet> = {
  name: "Turkey",
  sprite: "/sap/Turkey.webp",
  tier: 5,
  baseAttack: 3,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      const summoned = ctx.team.get(ctx.source.index);
      if (!summoned || summoned.getHealth() <= 0) return EMPTY_ABILITY_RESPONSE;
      const target = [summoned.clone()];
      summoned.addStats([3 * ctx.level, ctx.level]);

      return {
        target,
        change: `gave +${3 * ctx.level}/${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Friend summoned: Give it +${3 * level} attack and +${level} health.`,
};