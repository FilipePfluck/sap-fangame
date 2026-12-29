import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe("Kangaroo", () => {
  it.each([
    { level: 1, expected: { attack: 3, health: 3 } },
    { level: 2, expected: { attack: 4, health: 4 } },
    { level: 3, expected: { attack: 5, health: 5 } },
  ])(
    "gains +$level/+$level when its friend ahead attacks at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [
          pet(),
          pet({ type: "Kangaroo", attack: 2, health: 2, level }),
        ],
        [pet()]
      );

      expect(steps[1].attackerTeam[0]).toMatchObject({
        type: "Kangaroo",
        ...expected,
      });
    }
  );

  it("does not trigger from its own attack when a friend is behind", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Kangaroo", attack: 2, health: 2, level: 1 }), pet()],
      [pet({ health: 50 })]
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({
      type: "Kangaroo",
      attack: 2,
      health: 1,
    });
  });
});
