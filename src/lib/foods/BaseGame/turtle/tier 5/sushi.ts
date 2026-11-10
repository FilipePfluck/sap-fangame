import type { FoodType } from "@/lib/types";

export const Sushi: FoodType = {
  name: "Sushi",
  id: 12,
  sprite: "/sap/sushi.png",
  tier: 5,
  isToken: false,
  effect: {
    attack: 1,
    health: 1,
    experience: 0,
    temporary: false,
  },
  targeting: { random: 3 },
  description: "Give three random pets +1 attack and +1 health.",
};
