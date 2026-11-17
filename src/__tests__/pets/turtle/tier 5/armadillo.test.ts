import { describe, it, expect } from "vitest";
import { battleContext, pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";
import { Trigger } from "@/lib/types";
import { simulateBattle } from "@/lib/game/battle";

describe("Armadillo", () => {
  it.each([
    { level: 1, bonus: 8 },
    { level: 2, bonus: 16 },
    { level: 3, bonus: 24 },
  ])(
    "gives all living pets +$bonus health at level $level",
    ({ level, bonus }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Armadillo", attack: 4, health: 8, level }),
          pet({  health: 20 }),
        ],
        [pet({  health: 20 })],
        PET_REGISTRY
      );

      expect(steps[1].attackerTeam[0].health).toBe(7 + bonus);
      expect(steps[1].attackerTeam[1].health).toBe(20 + bonus);
      expect(steps[1].defenderTeam[0].health).toBe(16 + bonus);
    }
  );

  it("does not buff pets at zero or negative health", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Armadillo" }),
        pet({ health: 0 }),
        pet({ health: -3 }),
        pet({ health: 10 }),
      ],
      [pet()],
      PET_REGISTRY
    );

    expect(steps[1].attackerTeam.length).toBe(2);
    expect(steps[1].attackerTeam[0]).toMatchObject({ health: 8 });
    expect(steps[1].attackerTeam[1]).toMatchObject({ health: 18 });
  });
});
