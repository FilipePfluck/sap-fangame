import type { FoodType } from "@/lib/types";

export const Sushi: FoodType = {
  name: "Sushi",
  sprite: "/sap/sushi.png",
  tier: 5,
  isToken: false,
  effect: { stats: { value: [1, 1] } },
  targeting: { random: 3 },
  description: "Give three random pets +1 attack and +1 health.",
};
