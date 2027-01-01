import { FoodType, Trigger } from "@/lib/types";

export const Pill: FoodType = {
  name: "Pill",
  id: 3,
  sprite: "/sap/pill.png",
  tier: 2,
  isToken: false,
  cost: 1,
 effect: { logEvent: { event: Trigger.faint } },
  description: "Make one pet faint. Always on sale!",
};
