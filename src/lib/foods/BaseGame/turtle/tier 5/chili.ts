import type { FoodType } from "@/lib/types";
import { ChiliPerk } from "@/lib/perks/tier 5/chili";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Chili: FoodType = {
  name: "Chili",
  sprite: "/sap/chili.png",
  tier: 5,
  perk: ChiliPerk,
  effect: { perk: { type: ChiliPerk, replace: true } },
  isToken: false,
  description: givePerkDescription(ChiliPerk),
};
