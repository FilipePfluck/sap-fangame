import { FoodType, Trigger } from "@/lib/types";

export const Apple: FoodType = {
  name: "Apple",
  id: 1,
  sprite: "/sap/apple.png",
  tier: 1,
  foodGroup: "apple",
  isToken: false,
  effect: { stats: { value: [1, 1] }, logEvent: { event: Trigger.ate_food } },
  description: "Give one pet +1 attack and +1 health.",
};
