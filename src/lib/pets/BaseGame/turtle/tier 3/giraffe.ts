import {
  AbilityRelation,
  StaticPet,
 Tag, Trigger,
} from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Giraffe: Readonly<StaticPet> = {
  name: "Giraffe",
  id: 27,
  sprite: "/sap/Giraffe.png",
  tier: 3,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Buff],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      return new ProcessChange(
        ctx,
        ctx.team.allAhead(ctx.self.index).slice(-ctx.level),
        { stats: { value: [1, 1] } }
      );
    },
  }),
  description: (level: number) =>
    `Start of turn: Give the nearest ${level} ${level > 1 ? "friends" : "friend"} ahead +1 attack and +1 health.`,
};