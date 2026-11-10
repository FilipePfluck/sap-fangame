import type { FoodType } from "@/lib/types";

export const BreadCrumbs: FoodType = {
  name: "Bread Crumbs",
  id: 19,
  sprite: "/sap/bread-crumbs.png",
  tier: 1,
  isToken: true,
  cost: 0,
  effect: {
    attack: 1,
    health: 0,
    experience: 0,
    temporary: false,
  },
  description: "Give one pet +1 attack.",
};
