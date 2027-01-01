import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { PopcornPerk } from "@/lib/perks/tier 6/popcorn";
import { PET_REGISTRY } from "@/lib/pets";

describe("Popcorn", () => {
  it.each([
    { source: "Sloth", expectedTier: 1 },
    { source: "Flamingo", expectedTier: 2 },
    { source: "Dodo", expectedTier: 3 },
    { source: "Hippo", expectedTier: 4 },
    { source: "Rhino", expectedTier: 5 },
    { source: "Dragon", expectedTier: 6 },
  ])("summons a $expectedTier tier pet from $source", ({ source, expectedTier }) => {
    const { steps } = simulateBattle(
      [pet({ type: source, perk: PopcornPerk })],
      [pet()]
    );

    const summoned = steps[1].attackerTeam[0];
    expect(PET_REGISTRY[summoned.type].tier).toBe(expectedTier);
  });

  it("has the base stats of the summoned static pet", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Dragon", perk: PopcornPerk })],
      [pet()]
    );

    const summoned = steps[1].attackerTeam[0];
    const staticPet = PET_REGISTRY[summoned.type];
    expect(summoned.attack).toEqual(staticPet.baseAttack);
    expect(summoned.health).toEqual(staticPet.baseHealth);
    expect(summoned.tempAttack).toEqual(0);
    expect(summoned.tempHealth).toEqual(0);
  })
});
