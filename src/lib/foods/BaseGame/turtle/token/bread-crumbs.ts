import type { FoodType } from "@/lib/types";

export const BreadCrumbs: FoodType = {
  name: "Bread Crumbs",
  sprite: "/sap/bread-crumbs.webp",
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
