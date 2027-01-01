import { FoodType, Trigger } from "@/lib/types";

export const Sushi: FoodType = {
  name: "Sushi",
  id: 12,
  sprite: "/sap/sushi.png",
  tier: 5,
  isToken: false,
  effect: { stats: { value: [1, 1] }, logEvent: { event: Trigger.ate_food } },
  targeting: { random: 3 },
  description: "Give three random pets +1 attack and +1 health.",
};
