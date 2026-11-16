import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";
import { petToString } from "@/lib/utils/flavor-text";

describe("Camel", () => {
  it.each([
    { level: 1, ability: "+1/+2", result: "Sloth (2/12)" },
    { level: 2, ability: "+2/+4", result: "Sloth (3/14)" },
    { level: 3, ability: "+3/+6", result: "Sloth (4/16)" },
  ])(
    "gives the nearest friend behind $ability when damaged at level $level",
    ({ level, result }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Camel", attack: 3, health: 3, level }),
          pet({ health: 10 }),
        ],
        [pet({ health: 100 })],
        PET_REGISTRY
      );

      expect(petToString(steps[1].attackerTeam[1])).toBe(result);
    }
  );

  it("skips a pending faint to buff the nearest living friend behind", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Camel" }),
        pet({ health: 0 }),
        pet(),
      ],
      [pet()],
      PET_REGISTRY
    );

    expect(steps[1].attackerTeam.length).toBe(1);
    expect(steps[1].attackerTeam[0]).toMatchObject({ attack: 2, health: 3 });
  });
});
