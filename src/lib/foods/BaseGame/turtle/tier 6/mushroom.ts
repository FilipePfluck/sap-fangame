import { FoodType, Trigger } from "@/lib/types";
import { MushroomPerk } from "@/lib/perks/tier 6/mushroom";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Mushroom: FoodType = {
  name: "Mushroom",
  id: 17,
  sprite: "/sap/mushroom.png",
  tier: 6,
  perk: MushroomPerk,
  effect: {
    perk: { type: MushroomPerk, replace: true },
    logEvent: { event: Trigger.ate_food },
  },
  isToken: false,
  description: givePerkDescription(MushroomPerk),
};
