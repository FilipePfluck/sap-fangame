import { AbilityContext, AbilityRelation, Team, Trigger } from "@/lib/types";
import { DOES_NOT_DECAY, AbilityPerk } from "@/lib/perks/perk";
import { PetInstance } from "@/lib/pets/pet";
import { ProcessChange } from "@/lib/pets/ability";
import { SummonPriority } from "@/lib/board/board";
import { pickRandom } from "@/lib/utils/random";

export const PopcornPerk: AbilityPerk = {
  name: "Popcorn",
  description: "Faint: Summon a random pet from the same tier.",
  usesRemaining: DOES_NOT_DECAY,

  trigger: Trigger.faint,
  relation: AbilityRelation.SELF,
};

export function popcornEffect(ctx: AbilityContext): ProcessChange {
  const pack = Object.values(ctx.team.getPetRegistry());
  const targetTier = ctx.source.pet.getStatic().tier;
  const pool = pack.filter((p) => p.tier == targetTier && !p.isToken);
  const summon = pickRandom(pool);

  return new ProcessChange(ctx, [], {
    queuedSummon: {
      reference: {
        summoned: PetInstance.fromType(summon),
        source: ctx.self.pet,
        index: ctx.self.index,
        priority: SummonPriority.PERK,
      },
      team: Team.PLAYER,
    },
  });
}