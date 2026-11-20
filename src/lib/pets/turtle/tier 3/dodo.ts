import {
  AbilityRelation,
  AbilityTeam,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Dodo: Readonly<StaticPet> = {
  name: "Dodo",
  sprite: "/sap/dodo.webp",
  tier: 3,
  baseAttack: 4,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.team == undefined) throw new Error("Expected team to be defined");
      const friend = ctx.team.ahead(ctx.source.getId());
      if (!friend) return EMPTY_ABILITY_RESPONSE;
      const target = friend.clone();
      const change = Math.floor(ctx.source.getAttack() * 0.5 * ctx.level);
      friend.addAttack(change);

      return {
        target: [target],
        change: `gave +${change} attack`,
      };
    },
  }),
  description: (level: number) =>
    `Start of battle: Give ${level * 50}% of attack to nearest friend ahead.`,
};
