import  { FoodType, Trigger } from "@/lib/types";

export const BreadCrumbs: FoodType = {
  name: "Bread Crumbs",
  id: 19,
  sprite: "/sap/bread-crumbs.png",
  tier: 1,
  isToken: true,
  cost: 0,
  effect: { stats: { value: [1, 0] }, logEvent: { event: Trigger.ate_food } },
  description: "Give one pet +1 attack.",
};
