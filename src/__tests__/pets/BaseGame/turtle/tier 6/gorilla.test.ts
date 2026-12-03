import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { PET_REGISTRY } from "@/lib/pets";

// TODO - Fix Coconut to fix test, currently attacks bypass it
describe("Gorilla", () => {
  it.each([
    { level: 1, expectedOn: [1] },
    { level: 2, expectedOn: [1, 3] },
    { level: 3, expectedOn: [1, 3, 5] },
  ])("gains Coconut up to $level times per battle", ({ level, expectedOn }) => {
    const { steps } = simulateBattle(
      [pet({ type: "Gorilla", health: 50, level })],
      [pet({ health: 50 })]
    );

    const notExpectedOn = [1, 3, 5].filter(step => !expectedOn.includes(step));

    for (const step of notExpectedOn)
      expect(steps[step].attackerTeam[0].perk).toBeNull()

    for (const step of expectedOn)
      expect(steps[step].attackerTeam[0].perk?.name).toBe("Coconut");
  });

  it("resolves both level 2 Elephant hits before Gorilla activates Hurt", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Elephant", attack: 3, health: 7, level: 2 }),
        pet({ type: "Gorilla", attack: 7, health: 10, level: 2 }),
      ],
      [pet({  health: 100 })],
      PET_REGISTRY
    );

    expect(steps[1].attackerTeam[1]).toMatchObject({
      health: 8,
      perk: { name: "Coconut" },
    });
  });
});
