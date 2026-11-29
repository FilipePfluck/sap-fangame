import { AbilityContext, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, TriggerPerk } from "@/lib/perks/perk";

export const BreadPerk: TriggerPerk = {
  name: "Bread",
  description: "End turn: Gain +7 health until next turn.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.end_turn,
};

export function breadEffect(ctx: AbilityContext) {
  const BREAD_STRENGTH = 7;
  ctx.self.pet.addTempStats([0, BREAD_STRENGTH]);
}