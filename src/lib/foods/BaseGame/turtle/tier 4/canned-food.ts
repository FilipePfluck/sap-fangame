import type { FoodType } from "@/lib/types";

export const CannedFood: FoodType = {
  name: "Canned Food",
  id: 10,
  sprite: "/sap/canned-food.png",
  tier: 4,
  isToken: false,
  effect: {}, // TODO: Implement shop scaling
  description: "Give all current and future shop pets +1 attack and +1 health.",
};
