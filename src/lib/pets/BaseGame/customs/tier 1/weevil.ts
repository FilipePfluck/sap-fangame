import {
  AbilityContext,
  AbilityRelation,
  LimitPeriod,
  type StaticPet,
  Tag,
  Trigger,
} from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

const TRIGGER_LIMIT = 3;

export const Weevil: Readonly<StaticPet> = {
  name: "Weevil",
  id: 75,
  sprite: "/sap/Weevil.png",
  tier: 1,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  tags: [Tag.Food],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    relation: AbilityRelation.FRIENDLY,
    limit: { uses: TRIGGER_LIMIT, per: LimitPeriod.Turn },
    fn: (ctx: AbilityContext) => {
      if (ctx.source?.pet == undefined)
        throw new Error("Expected source to be defined");

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.ate_food,
        TRIGGER_LIMIT
      );
      if (!hasUses) return new ProcessChange({});

      return new ProcessChange(
        { stats: { value: [ctx.level, 0], temporary: true } },
        [ctx.source.pet],
        ctx
      );
    },
  }),
  description: (level) =>
    `Friendly ate food: Give +${level} attack until next turn.  Works ${TRIGGER_LIMIT} times per turn`,
};
