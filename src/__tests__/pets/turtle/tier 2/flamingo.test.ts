import { describe, it, expect } from "vitest";
import { battleContext, pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";
import { Trigger } from "@/lib/types";
import { petToString } from "@/lib/utils/flavor-text";
import { simulateBattle } from "@/lib/game/battle";

describe("Flamingo", () => {
  it.each([
    {
      level: 1,
      expected: ["Sloth (2/2)", "Sloth (2/2)", "Sloth (1/1)", "Sloth (1/1)"],
    },
    {
      level: 2,
      expected: ["Sloth (3/3)", "Sloth (3/3)", "Sloth (1/1)", "Sloth (1/1)"],
    },
    {
      level: 3,
      expected: ["Sloth (4/4)", "Sloth (4/4)", "Sloth (1/1)", "Sloth (1/1)"],
    },
  ])(
    "gives the two nearest friends behind +$level/+$level at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Flamingo", level }), pet(), pet(), pet(), pet()],
        [pet(), pet()],
        PET_REGISTRY
      );

      expect(steps[1].attackerTeam.map(petToString)).toMatchObject(expected);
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
