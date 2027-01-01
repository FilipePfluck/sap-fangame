import { FoodType, Trigger } from "@/lib/types";

export const Cupcake: FoodType = {
  name: "Cupcake",
  id: 5,
  sprite: "/sap/cupcake.png",
  tier: 2,
  isToken: false,
  effect: {
    stats: { value: [3, 3], temporary: true },
    logEvent: { event: Trigger.ate_food },
  },
  description: "Give one pet +3 attack and +3 health until next turn.",
};
