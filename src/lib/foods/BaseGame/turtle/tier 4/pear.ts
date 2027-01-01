import { FoodType, Trigger } from "@/lib/types";

export const Pear: FoodType = {
  name: "Pear",
  id: 11,
  sprite: "/sap/pear.png",
  tier: 4,
  isToken: false,
  effect: { stats: { value: [2, 2] }, logEvent: { event: Trigger.ate_food } },
  description: "Give one pet +2 attack and +2 health.",
};
