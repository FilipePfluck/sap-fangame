import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe("Snake", () => {
  it.each([
    { level: 1, damage: 5, expectedHealth: 45 },
    { level: 2, damage: 10, expectedHealth: 40 },
    { level: 3, damage: 15, expectedHealth: 35 },
  ])(
    "deals $damage damage to a random enemy at level $level",
    ({ level, expectedHealth }) => {
      const { steps } = simulateBattle(
        [
          pet(),
          pet({ type: "Snake", attack: 8, health: 3, level }),
        ],
        [pet(), pet({ health: 50 })]
      );

      expect(steps[1].defenderTeam[0].health).toBe(expectedHealth);
    }
  );

  it("deals damage at most five times", () => {
    const { steps } = simulateBattle(
      [
        pet({ attack: 0 }),
        pet({ type: "Snake" }),
      ],
      [pet({ attack: 0, health: 50 })],
    );

    expect(steps.at(-1)?.defenderTeam[0].health).toBe(25);
  });
});
