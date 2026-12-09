import type { FoodType } from "@/lib/types";
import { givePerkDescription } from "@/lib/perks/give-perk-description";
import { CoconutPerk } from "@/lib/perks/tier 7/coconut";

export const Coconut: FoodType = {
  name: "Coconut",
  sprite: "/sap/coconut.webp",
  tier: 7,
  perk: CoconutPerk,
  isToken: true,
  description: givePerkDescription(CoconutPerk),
};
