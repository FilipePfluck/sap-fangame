import { describe, expect, it } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { CoconutPerk } from "@/lib/perks/tier 7/coconut";
import { dealDirectDamage } from "@/lib/utils/combat";

describe("Coconut", () => {
  // TODO - dealDirectDamage is deprecated
  it("blocks one direct hit completely", () => {
    const attacker = pet({ type: "Sloth", attack: 30, health: 10 });
    const target = pet({
      type: "Sloth",
      attack: 1,
      health: 10,
      perk: CoconutPerk,
    });

    expect(dealDirectDamage(attacker, target)).toBe(0);
    expect(target.health).toBe(10);
    expect(target.perk).toBeNull();
  });

  // TODO - Test does not test ability damage
  it("blocks one ability hit completely", () => {
    const { steps } = simulateBattle(
      [pet({ perk: CoconutPerk })],
      [pet({ attack: 50 }), pet()]
    );

    expect(steps[0].attackerTeam[0]?.perk).toMatchObject(CoconutPerk);
    expect(steps[1].attackerTeam[0]?.perk).toBeUndefined();
  });
});

