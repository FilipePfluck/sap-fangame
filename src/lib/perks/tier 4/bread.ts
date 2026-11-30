import { AbilityContext, AbilityResponse, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, TriggerPerk } from "@/lib/perks/perk";

export const BreadPerk: TriggerPerk = {
  name: "Bread",
  description: "End turn: Gain +7 health until next turn.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.end_turn,
};

export function breadEffect(ctx: AbilityContext): AbilityResponse {
  const BREAD_STRENGTH = 7;
  const initial = ctx.self.pet.getTempStats();
  ctx.self.pet.addTempStats([0, BREAD_STRENGTH]);
  const final = ctx.self.pet.getTempStats();

  return { change: `gained ${final[1] - initial[1]}`, target: [ctx.self.pet] }
}