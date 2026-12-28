import type { FoodType } from "@/lib/types";
import { MushroomPerk } from "@/lib/perks/tier 6/mushroom";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Mushroom: FoodType = {
  name: "Mushroom",
  sprite: "/sap/mushroom.png",
  tier: 6,
  perk: MushroomPerk,
  effect: { perk: { type: MushroomPerk, replace: true } },
  isToken: false,
  description: givePerkDescription(MushroomPerk),
};
