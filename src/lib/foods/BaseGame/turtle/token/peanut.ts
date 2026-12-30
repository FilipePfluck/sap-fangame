import type { FoodType } from "@/lib/types";
import { givePerkDescription } from "@/lib/perks/give-perk-description";
import { PeanutPerk } from "@/lib/perks/tier 7/peanut";

export const Peanut: FoodType = {
  name: "Peanut",
  id: 25,
  sprite: "/sap/peanut.png",
  tier: 7,
  perk: PeanutPerk,
  isToken: true,
  description: givePerkDescription(PeanutPerk),
};
