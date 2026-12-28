import type { FoodType } from "@/lib/types";

export const BreadCrumbs: FoodType = {
  name: "Bread Crumbs",
  sprite: "/sap/bread-crumbs.png",
  tier: 1,
  isToken: true,
  cost: 0,
  effect: { stats: { value: [1, 0] } },
  description: "Give one pet +1 attack.",
};
