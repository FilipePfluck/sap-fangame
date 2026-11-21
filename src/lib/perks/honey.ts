import { AbilityContext, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, TriggerPerk } from "@/lib/game/perk";
import { PetInstance } from "@/lib/game/pet";

export const HoneyPerk: TriggerPerk = {
  name: "Honey",
  description: "Faint: Summon a 1/1 Bee.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.faint,
};

export function honeyEffect(ctx: AbilityContext) {
  if (ctx.team == undefined) throw new Error("Expected team to be defined");

  ctx.team.pushSummonQueue({
    index: 0,
    pet: new PetInstance({ type: "Bee", attack: 1, health: 1 }),
    sourceAttack: ctx.self.getAttack(),
  });
}