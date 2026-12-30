import type { FoodType } from "@/lib/types";
import { SteakPerk } from "@/lib/perks/tier 6/steak";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Steak: FoodType = {
  name: "Steak",
  id: 16,
  sprite: "/sap/steak.png",
  tier: 6,
  perk: SteakPerk,
  isToken: false,
  description: givePerkDescription(SteakPerk),
};
