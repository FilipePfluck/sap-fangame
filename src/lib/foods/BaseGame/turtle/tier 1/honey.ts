import { HoneyPerk } from "@/lib/perks/tier 1/honey";
import { givePerkDescription } from "@/lib/perks/give-perk-description";
import { FoodType, Trigger } from "@/lib/types";

export const Honey: FoodType = {
  name: "Honey",
  id: 2,
  sprite: "/sap/honey.png",
  tier: 1,
  perk: HoneyPerk,
  effect: {
    perk: { type: HoneyPerk, replace: true },
    logEvent: { event: Trigger.ate_food },
  },
  isToken: false,
  description: givePerkDescription(HoneyPerk),
};
