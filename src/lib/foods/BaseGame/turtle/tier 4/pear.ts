import type { FoodType } from "@/lib/types";

export const Pear: FoodType = {
  name: "Pear",
  sprite: "/sap/pear.png",
  tier: 4,
  isToken: false,
  effect: { stats: { value: [2, 2] } },
  description: "Give one pet +2 attack and +2 health.",
};
