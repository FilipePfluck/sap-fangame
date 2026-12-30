import type { FoodType } from "@/lib/types";
import { ChiliPerk } from "@/lib/perks/tier 5/chili";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Chili: FoodType = {
  name: "Chili",
  id: 13,
  sprite: "/sap/chili.png",
  tier: 5,
  perk: ChiliPerk,
  isToken: false,
  description: givePerkDescription(ChiliPerk),
};
