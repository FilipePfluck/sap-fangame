import type { FoodType } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Melon: FoodType = {
  name: "Melon",
  id: 15,
  sprite: "/sap/melon.png",
  tier: 6,
  perk: MelonPerk,
  isToken: false,
  description: givePerkDescription(MelonPerk),
};
