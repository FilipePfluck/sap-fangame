import type { FoodType } from "@/lib/types";

export const BetterMilk: FoodType = {
  name: "Better Milk",
  id: 21,
  sprite: "/sap/Better_Milk.png",
  tier: 1,
  isToken: true,
  cost: 0,
  effect: {
    attack: 2,
    health: 4,
    experience: 0,
    temporary: false,
  },
  description: "Give one pet +2 attack and +4 health.",
};