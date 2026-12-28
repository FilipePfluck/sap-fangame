import type { FoodType } from "@/lib/types";
import { MeatBonePerk } from "@/lib/perks/tier 2/meat-bone";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const MeatBone: FoodType = {
  name: "Meat Bone",
  sprite: "/sap/meat-bone.png",
  tier: 2,
  perk: MeatBonePerk,
  effect: { perk: { type: MeatBonePerk, replace: true } },
  isToken: false,
  description: givePerkDescription(MeatBonePerk),
};
