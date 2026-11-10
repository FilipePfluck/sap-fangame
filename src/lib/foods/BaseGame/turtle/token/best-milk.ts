import type { FoodType } from "@/lib/types";

export const BestMilk: FoodType = {
  name: "Best Milk",
  id: 22,
  sprite: "/sap/Best_Milk.png",
  tier: 1,
  isToken: true,
  cost: 0,
  effect: {
    attack: 3,
    health: 6,
    experience: 0,
    temporary: false,
  },
  description: "Give one pet +3 attack and +6 health.",
};