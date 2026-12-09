import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe("Boar", () => {
  it.each([
    { level: 1, ability: "+4/+2", result: { attack: 5, health: 3 } },
    { level: 2, ability: "+8/+4", result: { attack: 9, health: 5 } },
    { level: 3, ability: "+12/+6", result: { attack: 13, health: 7 } },
  ])("gains $ability before attack at level $level", ({ level, result }) => {
    const { steps } = simulateBattle(
      [pet({ type: "Boar", level })],
      [pet({ attack: 0, health: 50 })]
    );

    expect(steps[1].attackerTeam[0]).toMatchObject(result);
  });

  it("retriggers", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Boar" })],
      [pet({ attack: 0, health: 50 })],
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({ attack: 5, health: 3 });
    expect(steps[2].attackerTeam[0]).toMatchObject({ attack: 9, health: 5 });
    expect(steps[3].attackerTeam[0]).toMatchObject({ attack: 13, health: 7 });
  });
});
