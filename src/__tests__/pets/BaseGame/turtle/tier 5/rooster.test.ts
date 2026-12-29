import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe("Rooster", () => {
  it.each([
    { level: 1 },
    { level: 2 },
    { level: 3 },
  ])(
    "summons $level Chick tokens with half its attack at level $level",
    ({ level }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Rooster", attack: 6, level })],
        [pet()]
      );

      const expected = { type: "Chick", attack: 3, health: 1 };
      expect(steps[1].attackerTeam.length).toBe(level);
      for (const pet of steps[1].attackerTeam)
        expect(pet).toMatchObject(expected);
    }
  );

  it("rounds half its attack down", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Rooster", attack: 5 })],
      [pet()]
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({
      type: "Chick",
      attack: 2,
    });
  });

  it("does not summon a Chick with 0 attack", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Rooster",  attack: 1 })],
      [pet()],
    );

    expect(steps[1].attackerTeam).toHaveLength(0);
  });
});
