import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe.todo("Tiger", () => {
  it("repeats a friend's Faint ability before that friend is removed", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Ant" }), pet({ type: "Tiger" })],
      [pet()]
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({
      type: "Tiger",
      attack: 3,
      health: 3,
    });
  });

  it.each([
    { level: 1, removal: 6 },
    { level: 2, removal: 9 },
    { level: 3, removal: 12 },
  ])(
    "repeats Wolverine at Tiger level $level without counting the hurt twice",
    ({ level, removal }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Elephant", attack: 0, health: 50, level: 3 }),
          pet({ health: 50 }),
          pet({ type: "Wolverine" }),
          pet({ type: "Tiger", health: 50, level }),
        ],
        [pet({ health: 50 })],
      );

      expect(steps[1].defenderTeam[0].health).toBe(50 - removal);
    }
  );

  it.each([
    // Dodo gives 2 attack itself, then the repeat gives 2 per Tiger level.
    { level: 1, expected: 5 },
    { level: 2, expected: 7 },
    { level: 3, expected: 9 },
  ])(
    "makes the friend directly ahead repeat their battle ability at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [
          pet(),
          pet({ type: "Dodo", attack: 4 }),
          pet({ type: "Tiger", level }),
        ],
        [pet({ attack: 0 })]
      );

      expect(steps[1].attackerTeam[0].attack).toBe(expected);
    }
  );
});

