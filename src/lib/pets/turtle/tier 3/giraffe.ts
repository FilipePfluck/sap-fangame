import {
  AbilityRelation, AbilityTeam,
  EMPTY_ABILITY_RESPONSE,
  PetData,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Giraffe: Readonly<StaticPet> = {
  name: "Giraffe",
  sprite: "/sap/Giraffe.webp",
  tier: 3,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const friends = ctx.team?.allAhead(ctx.source.getId()).slice(-ctx.level);

      if (!friends) return EMPTY_ABILITY_RESPONSE;
      if (friends.length === 0) return EMPTY_ABILITY_RESPONSE;

      const target = friends.map((p) => p.clone());
      for (const friend of friends) friend.addStats([1, 1]);

      return {
        target: target,
        change: "gave +1/+1",
      };
    },
  }),
  description: (level: number) =>
    `Start of turn: Give the nearest ${level} ${level > 1 ? "friends" : "friend"} ahead +1 attack and +1 health.`,
};