import { AbilityContext, AbilityRelation, Team, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, AbilityPerk } from "@/lib/perks/perk";
import { PetInstance } from "@/lib/pets/pet";
import { AbilityResponse, ProcessChange } from "@/lib/pets/ability";
import { SummonPriority } from "@/lib/board/board";

export const MushroomPerk: AbilityPerk = {
  name: "Mushroom",
  description: "Faint: Come back as a 1/1.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.faint,
  relation: AbilityRelation.SELF,
};

export function mushroomEffect(ctx: AbilityContext): AbilityResponse {
  return new ProcessChange(ctx, [], {
    queuedSummon: {
      reference: {
        summoned: new PetInstance({
          type: ctx.self.pet.getType(),
          attack: 1,
          health: 1,
          xp: ctx.self.pet.getXp(),
        }),
        source: ctx.self.pet,
        index: ctx.self.index,
        priority: SummonPriority.PERK,
      },
      team: Team.PLAYER,
    },
  }).response;
}