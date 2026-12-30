import type { FoodType } from "@/lib/types";

export const Milk: FoodType = {
  name: "Milk",
  id: 20,
  sprite: "/sap/Milk.png",
  tier: 1,
  isToken: true,
  cost: 0,
  effect: {
    attack: 1,
    health: 2,
    experience: 0,
    temporary: false,
  },
  description: "Give one pet +1 attack and +2 health.",
};