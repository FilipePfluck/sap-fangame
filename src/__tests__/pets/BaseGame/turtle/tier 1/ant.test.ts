import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe("Ant", () => {
  it.each([
    { level: 1, expected: { attack: 2, health: 2 } },
    { level: 2, expected: { attack: 3, health: 3 } },
    { level: 3, expected: { attack: 4, health: 4 } },
  ])(
    "buffs only remaining friend for +$level/+$level on faint at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Ant", level }), pet()],
        [pet()]
      );

      expect(steps[1].attackerTeam[0]).toMatchObject(expected);
    }
  );
});
