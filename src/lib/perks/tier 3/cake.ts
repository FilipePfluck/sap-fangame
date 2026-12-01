import { AbilityContext, Trigger } from "@/lib/types";
import { BasePerkType, DOES_NOT_DECAY, AbilityPerk } from "@/lib/perks/perk";
import { AbilityResponse } from "@/lib/pets/ability";

export const CakePerk: BasePerkType | AbilityPerk = {
  name: "Cake",
  description: "End turn: Increase sell value by 1 gold.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.end_turn,
};

export function cakeEffect(ctx: AbilityContext): AbilityResponse {
  ctx.self.pet.incrementSellValue(1);

  return { change: "gained +1 sell value", targets: [ctx.self.pet] };
}
