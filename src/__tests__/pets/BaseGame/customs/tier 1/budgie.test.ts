import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { PopcornPerk } from "@/lib/perks/tier 6/popcorn";

describe("Budgie", () => {
  it.each([
    { level: 1, gains: 1 },
    { level: 2, gains: 2 },
    { level: 3, gains: 3 },
  ])(
    "gains +gains health at $level level",
    ({ level, gains }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Budgie", level })],
        [pet({ attack: 0 })]
      );

      expect(steps[1].attackerTeam[0].health).toEqual(1 + gains);
    }
  );
  
  it("gains Popcorn", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Budgie" })],
      [pet({ attack: 0 })]
    );

    expect(steps[0].attackerTeam[0].perk).toBeNull();
    expect(steps[1].attackerTeam[0].perk).toEqual(PopcornPerk);
  });
});
