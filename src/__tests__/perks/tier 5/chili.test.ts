import { describe, expect, it } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { ChiliPerk } from "@/lib/perks/tier 5/chili";
import { GarlicPerk } from "@/lib/perks/tier 3/garlic";

describe("Chili", () => {
  it("deals 5 ability damage to the second enemy during the attack", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Sloth", health: 10, perk: ChiliPerk })],
      [pet({ type: "Sloth", health: 10 }), pet({ type: "Sloth", health: 10 })]
    );

    expect(steps[1].defenderTeam[0].health).toBe(9);
    expect(steps[1].defenderTeam[1].health).toBe(5);
  });

  it("uses ability-damage defenses", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Sloth", health: 10, perk: ChiliPerk })],
      [
        pet({ type: "Sloth", health: 10 }),
        pet({ type: "Sloth", health: 10, perk: GarlicPerk }),
      ]
    );

    expect(steps[1].defenderTeam[1].health).toBe(7);
  });

  it("fires the second enemy's Hurt ability", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Sloth", perk: ChiliPerk, health: 10 })],
      [pet({ type: "Sloth", health: 10 }), pet({ type: "Peacock", health: 6 })]
    );

    expect(steps[1].defenderTeam[1].attack).toBe(4);
  });

  it("works on faint", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Sloth", perk: ChiliPerk })],
      [pet({ type: "Sloth" }), pet({ health: 6 })]
    );

    expect(steps[1].defenderTeam[0].health).toBe(1);
  });
});
