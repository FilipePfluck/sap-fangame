import { FoodType, Trigger } from "@/lib/types";
import { MeatBonePerk } from "@/lib/perks/tier 2/meat-bone";
import { givePerkDescription } from "@/lib/perks/give-perk-description";

export const MeatBone: FoodType = {
  name: "Meat Bone",
  id: 4,
  sprite: "/sap/meat-bone.png",
  tier: 2,
  perk: MeatBonePerk,
  effect: {
    perk: { type: MeatBonePerk, replace: true },
    logEvent: { event: Trigger.ate_food },
  },
  isToken: false,
  description: givePerkDescription(MeatBonePerk),
};
