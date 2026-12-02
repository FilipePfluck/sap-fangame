import { AbilityContext, AbilityRelation, Trigger } from "@/lib/types";
import { AbilityPerk, DOES_NOT_DECAY } from "@/lib/perks/perk";
import {
  AbilityResponse,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

const CHILI_DAMAGE = 5;

export const ChiliPerk: AbilityPerk = {
  name: "Chili",
  description: `Attack second enemy for ${CHILI_DAMAGE} damage.`,
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.after_attack,
  relation: AbilityRelation.SELF,
};

export function chiliEffect(ctx: AbilityContext): AbilityResponse {
  if (ctx.enemyTeam == undefined)
    throw new Error("Expected enemy team to be defined");
  const isAttackedAlive =
    ctx.enemyTeam.get(0) != null &&
    ctx.enemyTeam.get(0)?.getLoggedEvents(Trigger.faint) == 0;

  const target = isAttackedAlive
    ? ctx.enemyTeam.front(2)[1]
    : ctx.enemyTeam.front()[0];

  if (!target) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
  return new ProcessChange(ctx, [target], { damage: { value: 5 } }).response;
}
