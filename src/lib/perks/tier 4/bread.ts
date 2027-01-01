import { AbilityContext, AbilityRelation, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, AbilityPerk } from "@/lib/perks/perk";
import { ProcessChange } from "@/lib/pets/ability";

export const BreadPerk: AbilityPerk = {
  name: "Bread",
  description: "End turn: Gain +7 health until next turn.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.end_turn,
  relation: AbilityRelation.SELF,
};

export function breadEffect(ctx: AbilityContext): ProcessChange {
  return new ProcessChange({
    stats: { value: [0, 7], temporary: true },
  }, [ctx.self.pet], ctx);
}