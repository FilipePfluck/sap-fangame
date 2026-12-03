import type { FoodType } from "@/lib/types";

export const Chocolate: FoodType = {
  name: "Chocolate",
  sprite: "/sap/chocolate.png",
  tier: 5,
  isToken: false,
  effect: { experience: 1 },
  description:
    "Give one pet +1 experience."
};
