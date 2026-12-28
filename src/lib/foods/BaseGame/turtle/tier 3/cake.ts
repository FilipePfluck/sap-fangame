import type { FoodType } from "@/lib/types";
import { CakePerk } from "@/lib/perks/tier 3/cake";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const Cake: FoodType = {
  name: "Cake",
  sprite: "/sap/cake.png",
  tier: 3,
  perk: CakePerk,
  effect: { perk: { type: CakePerk, replace: true } },
  isToken: false,
  description: givePerkDescription(CakePerk),
};
