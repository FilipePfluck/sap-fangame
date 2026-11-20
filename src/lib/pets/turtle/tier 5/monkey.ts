import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Monkey: Readonly<StaticPet> = {
  name: "Monkey",
  sprite: "/sap/Monkey.webp",
  tier: 5,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.end_turn,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const frontFriendly = ctx.team?.front()[0];
      if (!frontFriendly) return EMPTY_ABILITY_RESPONSE;
      const target = frontFriendly.clone();
      frontFriendly.addStats([2 * ctx.level, 2 * ctx.level]);

      return {
        target: [target],
        change: `gave +${ctx.level * 2}/${ctx.level * 2}`,
      };
    },
  }),
  description: (level: number) =>
    `End turn: Give front-most friendly pet +${2 * level} attack and +${2 * level} health.`,
};