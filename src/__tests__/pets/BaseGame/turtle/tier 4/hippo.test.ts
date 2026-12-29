import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";

describe("Hippo", () => {
  it.each([
    { level: 1, ability: "+3/+3", expected: { attack: 7, health: 9 } },
    { level: 2, ability: "+6/+6", expected: { attack: 10, health: 12 } },
    { level: 3, ability: "+9/+9", expected: { attack: 13, health: 15 } },
  ])("gains $ability per knock-out at level $level", ({ level, expected }) => {
    const { steps } = simulateBattle(
      [pet({ type: "Hippo", attack: 4, health: 7, level })],
      [pet()],
      PET_REGISTRY
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({
      ...expected,
      type: "Hippo",
    });
  });

  it("is capped at 3 triggers per battle", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Hippo", attack: 4, health: 7 })],
      [
        pet(),
        pet(),
        pet(),
        pet(),
        pet(),
      ],
      PET_REGISTRY
    );

    expect(steps.at(-1)?.attackerTeam[0]).toMatchObject({
      type: "Hippo",
      attack: 13,
      health: 11,
    });
  });
});
