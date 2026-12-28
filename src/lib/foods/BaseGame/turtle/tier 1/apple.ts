import type { FoodType } from "@/lib/types";

export const Apple: FoodType = {
  name: "Apple",
  sprite: "/sap/apple.png",
  tier: 1,
  foodGroup: "apple",
  isToken: false,
  effect: { stats: { value: [1, 1] } },
  description: "Give one pet +1 attack and +1 health.",
};
