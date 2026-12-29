import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe("Cricket", () => {
  it.each([
    { level: 1, expected: { type: "Zombie Cricket", attack: 1, health: 1 } },
    { level: 2, expected: { type: "Zombie Cricket", attack: 2, health: 2 } },
    { level: 3, expected: { type: "Zombie Cricket", attack: 3, health: 3 } },
  ])(
    "at level $level summons a $level/$level Zombie Cricket",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Cricket", level })],
        [pet()]
      );

      expect(steps[1].attackerTeam[0]).toMatchObject(expected);
    }
  );
});
