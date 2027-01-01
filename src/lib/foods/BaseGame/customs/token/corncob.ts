import { FoodType, Trigger } from "@/lib/types";
import { StatTarget } from "@/lib/pets/ability";

export const Corncob: FoodType = {
  name: "Corncob",
  id: 53,
  sprite: "/sap/Corncob.png",
  tier: 1,
  isToken: true,
  effect: {
    stats: { value: [1], target: StatTarget.LOWEST },
    logEvent: { event: Trigger.ate_food },
  },
  description: "Gives +1 to the lowest stat",
};
