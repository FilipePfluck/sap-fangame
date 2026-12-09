import {
  AbilityRelation,
  StaticPet,
  Tag,
  Trigger,
} from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

export const Snail: Readonly<StaticPet> = {
  name: "Snail",
  sprite: "/sap/snail.png",
  tier: 2,
  baseAttack: 2,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Buff],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.end_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.lastBattleResult !== "LOSS")
        return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      const targets = ctx.team.allAhead(ctx.self.index).slice(-3);
      return new ProcessChange(ctx, targets, {
        stats: { value: [ctx.level, 0] },
      }).response;
    },
  }),
  description: (level: number) =>
    `End turn: If you lost last battle, give the three nearest friends ahead +${level} attack.`,
};
