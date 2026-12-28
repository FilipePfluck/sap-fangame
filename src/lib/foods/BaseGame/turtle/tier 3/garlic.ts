import type { FoodType } from "@/lib/types";
import { GarlicPerk } from "@/lib/perks/tier 3/garlic";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Garlic: FoodType = {
  name: "Garlic",
  sprite: "/sap/garlic.png",
  tier: 3,
  perk: GarlicPerk,
  effect: { perk: { type: GarlicPerk, replace: true } },
  isToken: false,
  description: givePerkDescription(GarlicPerk),
};
