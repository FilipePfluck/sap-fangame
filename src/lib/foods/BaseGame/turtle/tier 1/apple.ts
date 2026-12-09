import type { FoodType } from "@/lib/types";

export const Apple: FoodType = {
  name: "Apple",
  sprite: "/sap/apple.webp",
  tier: 1,
  foodGroup: "apple",
  isToken: false,
  effect: {
    attack: 1,
    health: 1,
    experience: 0,
    temporary: false,
  },
  description: "Give one pet +1 attack and +1 health.",
};
