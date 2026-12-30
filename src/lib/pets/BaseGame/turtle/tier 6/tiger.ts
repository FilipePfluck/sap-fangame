import {
  AbilityContext,
  AbilityRelation,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { Tag } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Tiger: Readonly<StaticPet> = {
  name: "Tiger",
  id: 59,
  sprite: "/sap/tiger.png",
  tier: 6,
  baseAttack: 6,
  baseHealth: 4,
  isToken: false,
  tags: [Tag.Disruption],
  superTags: 2,
  abilities: createAbilityMap({
    trigger: Trigger.ability_activated,
    relation: AbilityRelation.FRIENDLY_AHEAD,
    fn: (ctx: AbilityContext) => {
      if (ctx.lastTrigger == undefined) throw new Error("Expected last trigger to be defined");
      const ability = ctx.source.pet.getAbilities().get(ctx.lastTrigger);

      if (!ability)
        throw new Error(`Expected pet ahead to have an ability for ${Trigger[ctx.lastTrigger]}`);
      return ability.fn({ ...ctx, level: ctx.self.pet.getLevel() });
    }
  }),
  description: (level: number) => `The friend ahead repeats their ability in battle as if they were level ${level}.`,
};
