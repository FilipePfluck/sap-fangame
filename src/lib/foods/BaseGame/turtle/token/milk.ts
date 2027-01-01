import  { FoodType, Trigger } from "@/lib/types";

export const Milk: FoodType = {
  name: "Milk",
  id: 20,
  sprite: "/sap/Milk.png",
  tier: 1,
  isToken: true,
  cost: 0,
  effect: { stats: { value: [1, 2] }, logEvent: { event: Trigger.ate_food } },
  description: "Give one pet +1 attack and +2 health.",
};