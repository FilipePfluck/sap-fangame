import { FoodType, Trigger } from "@/lib/types";

export const SaladBowl: FoodType = {
  name: "Salad Bowl",
  id: 7,
  sprite: "/sap/salad-bowl.png",
  tier: 3,
  isToken: false,
  effect: { stats: { value: [1, 1] }, logEvent: { event: Trigger.ate_food } },
  targeting: { random: 2 },
  description: "Give two random pets +1 attack and +1 health.",
};
