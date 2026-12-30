import { AbilityRelation, StaticPet, Tag, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Fish: Readonly<StaticPet> = {
  name: "Fish",
  id: 5,
  sprite: "/sap/fish.png",
  tier: 1,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.LevelUp],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.level_up,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friends = ctx.team.getOther(ctx.self.pet);

      // TODO - Confirm implementation is OK w/ Tiger
      return new ProcessChange(ctx, pickN(friends, 2), {
        stats: { value: [ctx.level - 1, ctx.level - 1] },
      });
    },
  }),
  description: (level: number) =>
    level >= 3
      ? "No ability."
      : `Level up: Give two friends +${level} attack and +${level} health.`,
};
