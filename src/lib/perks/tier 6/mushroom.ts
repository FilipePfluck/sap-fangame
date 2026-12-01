import { AbilityContext, Team, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, AbilityPerk } from "@/lib/perks/perk";
import { PetInstance } from "@/lib/pets/pet";
import { AbilityResponse } from "@/lib/pets/ability";

export const MushroomPerk: AbilityPerk = {
  name: "Mushroom",
  description: "Faint: Come back as a 1/1.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.faint,
};

export function mushroomEffect(ctx: AbilityContext): AbilityResponse {
  ctx.team.pushSummonQueue({
    summoned: new PetInstance({
      type: ctx.self.pet.getType(),
      attack: 1,
      health: 1,
      xp: ctx.self.pet.getXp(),
    }),
    source: ctx.self.pet,
    index: ctx.self.index,
  });

  return {
    targets: [],
    change: `queued 1/1 copy of this as a summon for ${Team[ctx.team.getTeam()]}`,
  };
}