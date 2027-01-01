import  { FoodType, Trigger } from "@/lib/types";
import { givePerkDescription } from "@/lib/perks/give-perk-description";
import { PeanutPerk } from "@/lib/perks/tier 7/peanut";
import { CoconutPerk } from "@/lib/perks/tier 7/coconut";

export const Peanut: FoodType = {
  name: "Peanut",
  id: 25,
  sprite: "/sap/peanut.png",
  tier: 7,
  perk: PeanutPerk,
  effect: {
    perk: { type: CoconutPerk, replace: true },
    logEvent: { event: Trigger.ate_food },
  },
  isToken: true,
  description: givePerkDescription(PeanutPerk),
};
