import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { MelonPerk } from "@/lib/perks/tier 6/melon";

describe("Melon", () => {
  it("blocks up to 20 damage on the first hit, then clears", () => {
    const { steps } = simulateBattle(
      [pet({ health: 10, perk: MelonPerk })],
      [pet({ type: "Sloth", attack: 5, health: 100 })]
    );

    expect(steps[1].attackerTeam[0].health).toBe(10);
    expect(steps[1].attackerTeam[0].perk).toBeNull();
  });

  it("blocks exactly 20 and lets the remainder through on a bigger hit", () => {
    const { steps } = simulateBattle(
      [pet({ health: 10, perk: MelonPerk })],
      [pet({ attack: 21 })]
    );

    expect(steps[1].attackerTeam[0].health).toBe(9);
  });

  it("no longer blocks a second hit once used up", () => {
    const { steps } = simulateBattle(
      [pet({ health: 30, perk: MelonPerk })],
      [pet({ attack: 5, health: 50 })]
    );

    expect(steps[1].attackerTeam[0].health).toBe(30);
    expect(steps[2].attackerTeam[0].health).toBe(25);
  });
});
