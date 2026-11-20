import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";

describe("Hedgehog", () => {
  it.each([
    { level: 1, damage: 2, expectedHealth: [8, 7] },
    { level: 2, damage: 4, expectedHealth: [6, 5] },
    { level: 3, damage: 6, expectedHealth: [4, 3] },
  ])(
    "deals $damage damage to pet on both teams at level $level",
    ({ level, expectedHealth }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Hedgehog", level }), pet({ health: 10 }), pet()],
        [pet({ health: 10 })]
      );

      expect(steps[1].attackerTeam.length).toBe(1);
      expect(steps[1].defenderTeam.length).toBe(1);
      expect(steps[1].attackerTeam[0].health).toBe(expectedHealth[0]);
      expect(steps[1].defenderTeam[0].health).toBe(expectedHealth[1]);
    }
  );
});
