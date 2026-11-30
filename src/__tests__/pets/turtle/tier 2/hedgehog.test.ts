import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";

describe("Hedgehog", () => {
  it.each([
    { level: 1, damage: 2, expected: 8 },
    { level: 2, damage: 4, expected: 6 },
    { level: 3, damage: 6, expected: 4 },
  ])(
    "deals $damage damage to pet on both teams at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Hedgehog", attack: 0, level }),
          pet({ health: 10 }),
          pet(),
        ],
        [pet({ health: 10 })]
      );

      expect(steps[1].attackerTeam.length).toBe(1);
      expect(steps[1].defenderTeam.length).toBe(1);
      expect(steps[1].attackerTeam[0].health).toBe(expected);
      expect(steps[1].defenderTeam[0].health).toBe(expected);
    }
  );
});
