import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";

describe("Dog", () => {
  it.each([
    { level: 1, ability: "+2/+1", result: { tempAttack: 2, tempHealth: 1 } },
    { level: 2, ability: "+4/+2", result: { tempAttack: 4, tempHealth: 2 } },
    { level: 3, ability: "+6/+3", result: { tempAttack: 6, tempHealth: 3 } },
  ])(
    "gains $ability when a friend is summoned at level $level",
    ({ level, result }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Cricket" }), pet({ type: "Dog", level })],
        [pet()]
      );

      expect(steps[1].attackerTeam[1]).toMatchObject(result);
    }
  );
});
