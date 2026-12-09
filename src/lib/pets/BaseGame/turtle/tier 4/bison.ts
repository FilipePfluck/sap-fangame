import {
  AbilityRelation,
  StaticPet,
  Trigger,
  Tag
} from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

export const Bison: Readonly<StaticPet> = {
  name: "Bison",
  sprite: "/sap/bison.png",
  tier: 4,
  baseAttack: 4,
  baseHealth: 4,
  isToken: false,
  tags: [Tag.LevelUp],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.end_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const firstBison = ctx.team
        ?.getLiving()
        .filter((p) => p.getType() === "Bison")[0];
      if (firstBison.getId() !== ctx.self.pet.getId())
        return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      const hasLevel3Friend = ctx.team
        ?.getOther(ctx.self.pet)
        .some((p) => p.getLevel() === 3);
      if (!hasLevel3Friend) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, [ctx.self.pet], {
        stats: { value: [2 * ctx.level, 2 * ctx.level] },
      }).response;
    },
  }),
  description: (level: number) =>
    `End turn: If this has a level 3 friend, gain +${2 * level} attack and +${2 * level} health. Works for 1 Bison.`,
};
