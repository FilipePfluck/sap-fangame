import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";

describe("Spider", () => {
  it.each([
    { level: 1, expected: { attack: 2, health: 2, xp: 0 } },
    { level: 2, expected: { attack: 4, health: 4, xp: 2 } },
    { level: 3, expected: { attack: 6, health: 6, xp: 5 } },
  ])("summons a pet with $expected at $level level", ({ level, expected }) => {
    const { steps } = simulateBattle(
      [pet({ type: "Spider", attack: 2, health: 2, level })],
      [pet({ attack: 3, health: 100 })],
      PET_REGISTRY
    );
    const summoned = steps[1].attackerTeam[0];

    expect(PET_REGISTRY[summoned.type]).toMatchObject({
      tier: 3,
      isToken: false,
    });
    expect(summoned).toMatchObject(expected);
  });
});
