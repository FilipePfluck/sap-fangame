import type { FoodType } from "@/lib/types";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Honey: FoodType = {
  name: "Honey",
  id: 2,
  sprite: "/sap/honey.png",
  tier: 1,
  perk: HoneyPerk,
  isToken: false,
  description: givePerkDescription(HoneyPerk),
};
