import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";

describe("Mammoth", () => {
  it.each([
    { level: 1, expected: 3, effect: 2 },
    { level: 2, expected: 5, effect: 4 },
    { level: 3, expected: 7, effect: 6 },
  ])(
    "gives $effect/$effect to all allies on faint at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Mammoth", level }), pet(), pet(), pet(), pet()],
        [pet(), pet(), pet(), pet()]
      );

      for (const ally of steps[1].attackerTeam)
        expect(ally).toMatchObject({ attack: expected, health: expected });
      for (const enemy of steps[1].defenderTeam)
        expect(enemy).toMatchObject({ attack: 1, health: 1 });
    }
  );
});
