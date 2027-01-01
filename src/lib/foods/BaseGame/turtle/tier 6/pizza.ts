import { FoodType, Trigger } from "@/lib/types";

export const Pizza: FoodType = {
  name: "Pizza",
  id: 18,
  sprite: "/sap/pizza.png",
  tier: 6,
  isToken: false,
  effect: { stats: { value: [2, 2] }, logEvent: { event: Trigger.ate_food } },
  targeting: { random: 2 },
  description: "Give two random pets +2 attack and +2 health.",
};
