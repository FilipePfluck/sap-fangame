import type { FoodType } from "@/lib/types";

export const Pear: FoodType = {
  name: "Pear",
  id: 11,
  sprite: "/sap/pear.png",
  tier: 4,
  isToken: false,
  effect: {
    attack: 2,
    health: 2,
    experience: 0,
    temporary: false,
  },
  description: "Give one pet +2 attack and +2 health.",
};
