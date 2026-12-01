import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { transformPet, TransformPreserve, } from "@/lib/pets/pet";
import { AdultFlounder } from "@/lib/pets/SAPOther/adult-flounder";

const FOODS_TO_TRANSFORM = 2;

export const Flounder: Readonly<StaticPet> = {
  name: "Flounder",
  sprite: "/sap/Flounder.webp",
  tier: 5,
  baseAttack: 2,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (!ctx.bought?.food?.fed.includes(ctx.self.pet))
        return EMPTY_ABILITY_RESPONSE;

      const notActivated = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.ate_food,
        FOODS_TO_TRANSFORM
      );

      if (notActivated)
        return {
          targets: [],
          change: `${ctx.self.pet.getAbilityActivation(Trigger.ate_food) + 1}/ ${FOODS_TO_TRANSFORM}`,
        };

      transformPet(
        ctx.self,
        AdultFlounder,
        ctx.friends,
        new Map([[TransformPreserve.experience, false]])
      );

      return {
        targets: [ctx.self],
        change: 'transformed into Adult Flounder'
      }
    },
  }),
  description: (level: number) =>
    `Eats two food: Transform and give the two back-most friends +${level} experience.`,
};
