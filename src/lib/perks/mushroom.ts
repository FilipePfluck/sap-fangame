import { AbilityContext, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, TriggerPerk } from "@/lib/game/perk";
import { PetInstance } from "@/lib/game/pet";

export const MushroomPerk: TriggerPerk = {
  name: "Mushroom",
  description: "Faint: Come back as a 1/1.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.faint,
};

export function mushroomEffect(ctx: AbilityContext) {
  if (ctx.team == undefined) throw new Error("Expected team to be defined");

  ctx.team.pushSummonQueue({
    pet: new PetInstance({
      type: ctx.self.getType(),
      attack: 1,
      health: 1,
      xp: ctx.self.getXp(),
    }),
    sourceAttack: ctx.self.getAttack(),
    index: ctx.selfIndex,
  })
}