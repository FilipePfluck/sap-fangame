import type { FoodType } from "@/lib/types";
import { StatTarget } from "@/lib/pets/ability";

export const Corncob: FoodType = {
  name: "Corncob",
  sprite: "/sap/Corncob.png",
  tier: 1,
  isToken: true,
  effect: { stats: { value: [1], target: StatTarget.LOWEST } },
  description: "Gives +1 to the lowest stat",
};
