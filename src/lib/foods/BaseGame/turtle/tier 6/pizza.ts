import type { FoodType } from "@/lib/types";

export const Pizza: FoodType = {
  name: "Pizza",
  id: 18,
  sprite: "/sap/pizza.png",
  tier: 6,
  isToken: false,
  effect: {
    attack: 2,
    health: 2,
    experience: 0,
    temporary: false,
  },
  targeting: { random: 2 },
  description: "Give two random pets +2 attack and +2 health.",
};
