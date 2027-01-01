import  { FoodType, Trigger } from "@/lib/types";

export const BestMilk: FoodType = {
  name: "Best Milk",
  id: 22,
  sprite: "/sap/Best_Milk.png",
  tier: 1,
  isToken: true,
  cost: 0,
  effect: { stats: { value: [3, 6] }, logEvent: { event: Trigger.ate_food } },
  description: "Give one pet +3 attack and +6 health.",
};