import { ApiBoard, PetData } from "@/lib/types";
import {
  DOES_NOT_DECAY,
  isDefensivePerk,
  isOffensivePerk,
} from "@/lib/perks/perk";

export function livingPets(pets: ApiBoard): PetData[] {
  return pets
    .filter(pet => pet !== null)
    .filter(pet => pet.health > 0);
}

// The single place damage is ever applied to a pet — a normal front-line
// attack and every damage-dealing ability (Mosquito, Badger, Leopard, Rhino,
// Crocodile, Dolphin, ...) all route through this, so Garlic/Melon mitigation
// behaves identically no matter what dealt the damage. Returns the actual
// (post-mitigation) damage dealt.
//
// Peanut is NOT handled here — it only makes a normal front-line attack
// lethal, not ability damage, so battle.ts applies that check itself around
// its own two dealAbilityDamage calls.
export function dealDirectDamage(
  source: PetData,
  target: PetData
): number {
  let damage = source.attack;

  if (isOffensivePerk(source.perk)) {
    damage += source.perk.extraDamage;

    if (source.perk.usesRemaining !== DOES_NOT_DECAY) {
      source.perk.usesRemaining -= 1;
    }

    if (source.perk.usesRemaining === 0) {
      source.perk = null;
    }
  }

  if (isDefensivePerk(target.perk) && target.perk.blocksDirectDamage) {
    damage = target.perk.blocksAllDamage
      ? 0
      : Math.max(
          damage - target.perk.blocksFor,
          Math.min(damage, target.perk.minimumDamageTaken)
        );

    if (target.perk.usesRemaining !== DOES_NOT_DECAY) {
      target.perk.usesRemaining -= 1;
    }

    if (target.perk.usesRemaining === 0) {
      target.perk = null;
    }
  }

  target.health -= damage;
  return damage;
}

// Removes health directly, rather than dealing damage — so unlike ability
// damage, this never checks Garlic/Melon/Peanut. It always leaves a living pet
// at least 1 health. Returns the health actually removed.
export function removeHealth(target: PetData, amount: number): number {
  if (target.health <= 0) return 0;
  const healthBefore = target.health;
  target.health = Math.max(1, target.health - Math.max(0, amount));
  return healthBefore - target.health;
}

// Skunk-style effects remove a percentage of a pet's *current* health,
// rounded up.
export function removePercentageHealth(
  target: PetData,
  fraction: number
): number {
  return removeHealth(target, Math.ceil(target.health * fraction));
}
