import  { FoodType, Trigger } from "@/lib/types";

export const BetterApple: FoodType = {
  name: "Better Apple",
  id: 23,
  sprite: "/sap/Better_Apple.png",
  tier: 2,
  foodGroup: "apple",
  isToken: true,
  effect: { stats: { value: [2, 2] }, logEvent: { event: Trigger.ate_food } },
  description: "Give one pet +2 attack and +2 health.",
};