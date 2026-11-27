import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { PET_REGISTRY } from "@/lib/pets";

describe("Dodo", () => {
  it.each([
    { level: 1, ability: "50%", expected: 3 },
    { level: 2, ability: "100%", expected: 5 },
    { level: 3, ability: "150%", expected: 7 },
  ])(
    "gives $ability of its attack to the nearest friend ahead at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [pet({ health: 2 }), pet(), pet({ type: "Dodo", attack: 4, level })],
        [pet()],
        PET_REGISTRY
      );

      expect(steps[0].attackerTeam[1]).toMatchObject({ attack: 1 });
      expect(steps[1].attackerTeam[1]).toMatchObject({ attack: expected });
    }
  );
});
