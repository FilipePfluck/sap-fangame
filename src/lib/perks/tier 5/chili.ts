import {
  AbilityContext,
  DamageType,
  EMPTY_ABILITY_RESPONSE,
  Trigger,
} from "@/lib/types";
import { DOES_NOT_DECAY, AbilityPerk } from "@/lib/perks/perk";
import { AbilityResponse } from "@/lib/pets/ability";

const CHILI_DAMAGE = 5;

export const ChiliPerk: AbilityPerk = {
  name: "Chili",
  description: `Attack second enemy for ${CHILI_DAMAGE} damage.`,
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.after_attack,
};

export function chiliEffect(ctx: AbilityContext): AbilityResponse {
  if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined");
  const target = ctx.enemyTeam.front(2)[1];
  if (!target) return EMPTY_ABILITY_RESPONSE;

  const logTarget = [target.clone()];
  const damage = target.takeDamage(CHILI_DAMAGE, ctx.self.pet, DamageType.ABILITY);

  return {
    targets: logTarget,
    change: `dealt ${damage} damage`,
  }
}
