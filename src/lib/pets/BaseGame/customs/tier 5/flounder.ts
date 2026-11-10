import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { AdultFlounder } from "@/lib/pets/BaseGame/customs/token/adult-flounder";

const REQUIRED = 2;

export const Flounder: Readonly<StaticPet> = {
  name: "Flounder",
  id: 115,
  sprite: "/sap/Flounder.png",
  tier: 5,
  baseAttack: 2,
  baseHealth: 4,
  isToken: false,
  tags: [Tag.LevelUp],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const current = ctx.self.pet.logAbilityActivated(Trigger.ate_food) + 1;
      if (current < REQUIRED)
        return {
          targets: [],
          source: ctx.self,
          change: { progress: { current, required: REQUIRED } },
        };

      return new ProcessChange(ctx, [ctx.self.pet], {
        transform: { into: AdultFlounder, options: { experience: false } },
      }).response;
    },
  }),
  description: (level: number) =>
    `Eats two food: Transform and give the two back-most friends +${level} experience.`,
};
