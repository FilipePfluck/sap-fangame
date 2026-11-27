import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";
import { simulateBattle } from "@/lib/game/battle";

describe("Flamingo", () => {
  it.each([
    { level: 1, expected: { attack: 2, health: 2 } },
    { level: 2, expected: { attack: 3, health: 3 } },
    { level: 3, expected: { attack: 4, health: 4 } },
  ])(
    "gives the two nearest friends behind +$level/+$level at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Flamingo", level }), pet(), pet(), pet(), pet()],
        [pet()]
      );

      expect(steps[1].attackerTeam[0]).toMatchObject(expected);
      expect(steps[1].attackerTeam[1]).toMatchObject(expected);
      expect(steps[1].attackerTeam[2]).toMatchObject({ attack: 1, health: 1 });
      expect(steps[1].attackerTeam[3]).toMatchObject({ attack: 1, health: 1 });
    }
  );

  it("skips pending faints and buffs the nearest living friends behind", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Flamingo" }), pet({ health: 0 }), pet(), pet(), pet()],
      [pet(), pet()],
      PET_REGISTRY
    );

    expect(steps[1].attackerTeam.length).toEqual(3);
    expect(steps[1].attackerTeam[0]).toMatchObject({ attack: 2, health: 2 });
    expect(steps[1].attackerTeam[1]).toMatchObject({ attack: 2, health: 2 });
    expect(steps[1].attackerTeam[2]).toMatchObject({ attack: 1, health: 1 });
  });
});
