import { AbilityContext, Team, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, AbilityPerk } from "@/lib/perks/perk";
import { PetInstance } from "@/lib/pets/pet";
import { AbilityResponse } from "@/lib/pets/ability";

export const HoneyPerk: AbilityPerk = {
  name: "Honey",
  description: "Faint: Summon a 1/1 Bee.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.faint,
};

export function honeyEffect(ctx: AbilityContext): AbilityResponse {
  ctx.team.pushSummonQueue({
    index: 0,
    summoned: new PetInstance({ type: "Bee", attack: 1, health: 1 }),
    source: ctx.self.pet,
  });

  return { change: `queued 1/1 Bee summon for ${Team[ctx.team.getTeam()]}`, targets: [] };
}