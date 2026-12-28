import type { FoodType } from "@/lib/types";

export const Cupcake: FoodType = {
  name: "Cupcake",
  sprite: "/sap/cupcake.png",
  tier: 2,
  isToken: false,
  effect: { stats: { value: [3, 3], temporary: true } },
  description: "Give one pet +3 attack and +3 health until next turn.",
};
