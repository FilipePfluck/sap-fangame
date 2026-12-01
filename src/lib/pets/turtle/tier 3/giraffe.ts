import {
  AbilityRelation,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Giraffe: Readonly<StaticPet> = {
  name: "Giraffe",
  sprite: "/sap/Giraffe.webp",
  tier: 3,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(
        ctx,
        ctx.team.allAhead(ctx.self.index).slice(-ctx.level),
        { stats: { value: [1, 1] } }
      ).response;
    },
  }),
  description: (level: number) =>
    `Start of turn: Give the nearest ${level} ${level > 1 ? "friends" : "friend"} ahead +1 attack and +1 health.`,
};