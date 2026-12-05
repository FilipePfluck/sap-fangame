import { AbilityContext, AbilityRelation, Trigger } from "@/lib/types";
import { BasePerkType, DOES_NOT_DECAY, AbilityPerk } from "@/lib/perks/perk";
import { AbilityResponse, ProcessChange } from "@/lib/pets/ability";

export const CakePerk: BasePerkType | AbilityPerk = {
  name: "Cake",
  description: "End turn: Increase sell value by 1 gold.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.end_turn,
  relation: AbilityRelation.SELF,
};

export function cakeEffect(ctx: AbilityContext): AbilityResponse {
  return new ProcessChange(ctx, [], { sellValue: 1 }).response;
}
