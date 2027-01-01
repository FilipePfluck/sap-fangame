import { FoodType, Trigger } from "@/lib/types";

export const Chocolate: FoodType = {
  name: "Chocolate",
  id: 14,
  sprite: "/sap/chocolate.png",
  tier: 5,
  isToken: false,
  effect: { xp: 1, logEvent: { event: Trigger.ate_food } },
  description: "Give one pet +1 experience.",
};
