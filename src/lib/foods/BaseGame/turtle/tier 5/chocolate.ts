import type { FoodType } from "@/lib/types";

export const Chocolate: FoodType = {
  name: "Chocolate",
  id: 14,
  sprite: "/sap/chocolate.png",
  tier: 5,
  isToken: false,
  effect: {
    experience: 1,
    attack: 0,
    health: 0,
    temporary: false,
  },
  description: "Give one pet +1 experience.",
};
