import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";

describe("Wolverine", () => {
  it.each([
    { level: 1, removal: 3 },
    { level: 2, removal: 6 },
    { level: 3, removal: 9 },
  ])(
    "removes $removal health from every enemy after four friend hurts",
    ({ level, removal }) => {
      const { steps } = simulateBattle(
        [
          pet({ attack: 0, health: 50 }),
          pet({ type: "Wolverine", attack: 5, health: 7, level }),
        ],
        [pet({ health: 50 }), pet({ health: 50 })],
        PET_REGISTRY
      );
      const enemyHealth = (step: number) =>
        steps[step].defenderTeam.map((enemy) => enemy.health);

      expect(enemyHealth(3)).toEqual([50, 50]);
      expect(enemyHealth(4)).toEqual([50 - removal, 50 - removal]);
    }
  );

  it("counts each hit on the same friend as a separate hurt", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Elephant", attack: 0, health: 50, level: 3 }),
        pet({ health: 50 }),
        pet({ type: "Wolverine", attack: 5, health: 7 }),
      ],
      [pet({ attack: 1, health: 50 })]
    );

    expect(steps[0].defenderTeam[0].health).toBe(50);
    expect(steps[1].defenderTeam[0].health).toBe(47);
    expect(steps[2].defenderTeam[0].health).toBe(44);
    expect(steps[3].defenderTeam[0].health).toBe(41);
  });

  it("only increments when other friends are hurt", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Elephant", attack: 0, health: 50 }),
        pet({ type: "Wolverine", health: 50 }),
      ],
      [pet({ attack: 0, health: 50 })],
    );

    expect(steps.at(-1)?.defenderTeam[0].health).toBe(50);
  });
});
