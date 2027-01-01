import  { FoodType, Trigger } from "@/lib/types";

export const BetterMilk: FoodType = {
  name: "Better Milk",
  id: 21,
  sprite: "/sap/Better_Milk.png",
  tier: 1,
  isToken: true,
  cost: 0,
  effect: { stats: { value: [2, 4] }, logEvent: { event: Trigger.ate_food } },
  description: "Give one pet +2 attack and +4 health.",
};