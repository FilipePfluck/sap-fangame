import type { FoodType } from "@/lib/types";

export const SaladBowl: FoodType = {
  name: "Salad Bowl",
  sprite: "/sap/salad-bowl.png",
  tier: 3,
  isToken: false,
  effect: { stats: { value: [1, 1] } },
  targeting: { random: 2 },
  description: "Give two random pets +1 attack and +1 health.",
};
