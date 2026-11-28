import { describe, expect, it } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { CoconutPerk } from "@/lib/perks/tier 7/coconut";

describe("Coconut", () => {
  it("blocks one direct hit completely", () => {
    const { steps } = simulateBattle(
      [pet({ perk: CoconutPerk })],
      [pet({ attack: 50 })]
    );

    expect(steps[0].attackerTeam[0]?.perk).toMatchObject(CoconutPerk);
    expect(steps[1].attackerTeam[0]).toMatchObject({
      health: 1,
      perk: null,
    });
  });

  it("blocks one ability hit completely", () => {
    const { steps } = simulateBattle(
      [pet({ perk: CoconutPerk })],
      [pet({ type: "Leopard", attack: 50 })]
    );

    expect(steps[0].attackerTeam[0]?.perk).toMatchObject(CoconutPerk);
    expect(steps[1].attackerTeam[0]?.perk).toBeUndefined();
  });
});

