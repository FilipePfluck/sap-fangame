import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe("Camel", () => {
  it.each([
    { level: 1, ability: "+1/+2", expected: { attack: 2, health: 12 } },
    { level: 2, ability: "+2/+4", expected: { attack: 3, health: 14 } },
    { level: 3, ability: "+3/+6", expected: { attack: 4, health: 16 } },
  ])(
    "gives the nearest friend behind $ability when damaged at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Camel", attack: 3, health: 3, level }),
          pet({ health: 10 }),
        ],
        [pet({ health: 50 })]
      );

      expect(steps[1].attackerTeam[1]).toMatchObject(expected);
    }
  );

  it("skips a pending faint to buff the nearest living friend behind", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Camel" }), pet({ health: 0 }), pet()],
      [pet()]
    );

    expect(steps[1].attackerTeam.length).toBe(1);
    expect(steps[1].attackerTeam[0]).toMatchObject({ attack: 2, health: 3 });
  });
});
