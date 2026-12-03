import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe("Skunk", () => {
  it.each([
    { level: 1, effect: "33%", result: "Sloth (1/6)" },
    { level: 2, effect: "66%", result: "Sloth (1/3)" },
    { level: 3, effect: "99%", result: "Sloth (1/1)" },
  ])(
    "reduces the highest-health enemy's health by $effect at level $level, rounded up",
    ({ level, result }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Skunk", level })],
        [pet({ health: 10 })]
      );

      expect(steps[1].description).toContain(result);
    }
  );

  it("cannot reduce a pet's health below 1", () => {
    const { steps } = simulateBattle([pet({ type: "Skunk" })], [pet()]);
    expect(steps[1].description).toContain("Sloth (1/1)");
  });
});
