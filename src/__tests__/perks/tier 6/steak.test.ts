import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { SteakPerk } from "@/lib/perks/tier 6/steak";

describe("Steak", () => {
  it("increases base attack by +20", () => {
    const { steps } = simulateBattle(
      [pet({ attack: 1, perk: SteakPerk })],
      [pet({ health: 30 })]
    );

    expect(steps[1].defenderTeam[0].health).toBe(9);
  });

  it("is consumed after use", () => {
    const { steps } = simulateBattle(
      [pet({ attack: 1, health: 2, perk: SteakPerk })],
      [pet({ attack: 1, health: 22 })],
    );

    expect(steps[0].attackerTeam[0].perk?.name).toBe("Steak");
    expect(steps[1].attackerTeam[0].perk).toBe(null);
  });
});
