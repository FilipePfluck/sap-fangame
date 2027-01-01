import { FoodType, Trigger } from "@/lib/types";
import { GarlicPerk } from "@/lib/perks/tier 3/garlic";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Garlic: FoodType = {
  name: "Garlic",
  id: 6,
  sprite: "/sap/garlic.png",
  tier: 3,
  perk: GarlicPerk,
  effect: {
    perk: { type: GarlicPerk, replace: true },
    logEvent: { event: Trigger.ate_food },
  },
  isToken: false,
  description: givePerkDescription(GarlicPerk),
};
