import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { MeatBonePerk } from "@/lib/perks/tier 2/meat-bone";

describe("Meat Bone", () => {
  it("increases base attack by +3", () => {
    const { steps } = simulateBattle(
      [pet({ attack: 1, health: 4, perk: MeatBonePerk })],
      [pet({ health: 8 })]
    );

    expect(steps[1].defenderTeam[0].health).toBe(4);
  });
});
