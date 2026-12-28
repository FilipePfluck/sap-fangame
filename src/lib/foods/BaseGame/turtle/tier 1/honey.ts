import type { FoodType } from "@/lib/types";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Honey: FoodType = {
  name: "Honey",
  sprite: "/sap/honey.png",
  tier: 1,
  perk: HoneyPerk,
  effect: { perk: { type: HoneyPerk, replace: true } },
  isToken: false,
  description: givePerkDescription(HoneyPerk),
};
