import type { FoodType } from "@/lib/types";

export const BestApple: FoodType = {
  name: "Best Apple",
  id: 24,
  sprite: "/sap/Best_Apple.png",
  tier: 2,
  foodGroup: "apple",
  isToken: true,
  effect: {
    attack: 3,
    health: 3,
    experience: 0,
    temporary: false,
  },
  description: "Give one pet +3 attack and +3 health.",
};