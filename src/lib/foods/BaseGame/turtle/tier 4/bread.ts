import { FoodType, Trigger } from "@/lib/types";
import { BreadPerk } from "@/lib/perks/tier 4/bread";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Bread: FoodType = {
  name: "Bread",
  id: 9,
  sprite: "/sap/bread.png",
  tier: 4,
  perk: BreadPerk,
  effect: {
    perk: { type: BreadPerk, replace: true },
    logEvent: { event: Trigger.ate_food },
  },
  isToken: false,
  description: givePerkDescription(BreadPerk),
};
