import { FoodType, Trigger } from "@/lib/types";

export const BestApple: FoodType = {
  name: "Best Apple",
  id: 24,
  sprite: "/sap/Best_Apple.png",
  tier: 2,
  foodGroup: "apple",
  isToken: true,
  effect: { stats: { value: [3, 3] }, logEvent: { event: Trigger.ate_food } },
  description: "Give one pet +3 attack and +3 health.",
};