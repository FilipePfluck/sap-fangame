import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { GarlicPerk } from "@/lib/perks/tier 3/garlic";
import { simulateBattle } from "@/lib/game/battle";

describe("Garlic", () => {
  it("reduces incoming damage by 2", () => {
    const { steps } = simulateBattle(
      [pet({ health: 10, perk: GarlicPerk })],
      [pet({ attack: 5 })]
    );

    expect(steps[1].attackerTeam[0].health).toBe(7);
  });

  it("does not increase damage for attackers with only 1 attack", () => {
    const { steps } = simulateBattle(
      [pet({ health: 10, perk: GarlicPerk })],
      [pet()]
    );

    expect(steps[1].attackerTeam[0].health).toBe(9);
  });
});
