import { describe, expect, it } from "vitest";
import { MushroomPerk } from "@/lib/perks/tier 6/mushroom";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { getMinimumXpFor } from "@/lib/board/board";

describe("Mushroom", () => {
  it("summons the same pet as a 1/1", () => {
    const { steps } = simulateBattle(
      [pet({ attack: 20, health: 20, level: 2, perk: MushroomPerk })],
      [pet({ attack: 20, health: 20 })]
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({
      type: "Sloth",
      xp: getMinimumXpFor(2),
      attack: 1,
      health: 1,
      perk: null,
    });
  });
});
