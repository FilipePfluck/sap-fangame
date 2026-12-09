import { AbilityContext, AbilityRelation, Team, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, AbilityPerk } from "@/lib/perks/perk";
import { PetInstance } from "@/lib/pets/pet";
import { AbilityResponse, ProcessChange } from "@/lib/pets/ability";
import { SummonPriority } from "@/lib/board/board";

export const HoneyPerk: AbilityPerk = {
  name: "Honey",
  description: "Faint: Summon a 1/1 Bee.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.faint,
  relation: AbilityRelation.SELF,
};

export function honeyEffect(ctx: AbilityContext): AbilityResponse {
  return new ProcessChange(ctx, [], {
    queuedSummon: {
      reference: {
        summoned: new PetInstance({
          type: "Bee",
          attack: ctx.level,
          health: ctx.level,
        }),
        index: ctx.self.index,
        source: ctx.self.pet,
        priority: SummonPriority.PERK,
      },
      team: Team.PLAYER,
    },
  }).response;
}