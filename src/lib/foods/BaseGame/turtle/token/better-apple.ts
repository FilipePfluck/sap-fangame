import type { FoodType } from "@/lib/types";

export const BetterApple: FoodType = {
  name: "Better Apple",
  id: 23,
  sprite: "/sap/Better_Apple.png",
  tier: 2,
  foodGroup: "apple",
  isToken: true,
  effect: {
    attack: 2,
    health: 2,
    experience: 0,
    temporary: false,
  },
  description: "Give one pet +2 attack and +2 health.",
};