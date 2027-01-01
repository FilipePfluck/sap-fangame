import { FoodType, Trigger } from "@/lib/types";
import { ChiliPerk } from "@/lib/perks/tier 5/chili";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Chili: FoodType = {
  name: "Chili",
  id: 13,
  sprite: "/sap/chili.png",
  tier: 5,
  perk: ChiliPerk,
  effect: {
    perk: { type: ChiliPerk, replace: true },
    logEvent: { event: Trigger.ate_food },
  },
  isToken: false,
  description: givePerkDescription(ChiliPerk),
};
