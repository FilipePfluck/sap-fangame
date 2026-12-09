import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

export const Dodo: Readonly<StaticPet> = {
  name: "Dodo",
  sprite: "/sap/dodo.png",
  tier: 3,
  baseAttack: 4,
  baseHealth: 2,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friend = ctx.team.ahead(ctx.self.index);
      if (!friend) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, friend, {
        stats: {
          value: [Math.floor(ctx.source.pet.getAttack() * 0.5 * ctx.level), 0],
        },
      }).response;
    },
  }),
  description: (level: number) =>
    `Start of battle: Give ${level * 50}% of attack to nearest friend ahead.`,
};
