import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { PeanutPerk } from "@/lib/perks/tier 7/peanut";
import { MelonPerk } from "@/lib/perks/tier 6/melon";

describe("Peanut", () => {
  it("knocks out any pet it deals damage to in combat", () => {
    const { result } = simulateBattle(
      [pet({ perk: PeanutPerk, health: 2 })],
      [pet({ health: 50 })]
    );

    expect(result).toBe("WIN");
  });

  it("Peanut requires damage to kill", () => {
    const { result } = simulateBattle(
      [pet({ perk: PeanutPerk })],
      [pet({ perk: MelonPerk })]
    );

    // Scorpion's 1 dmg is fully blocked (min(20,1)=1) — Sloth takes 0, so it
    // wasn't "hurt" and Peanut's instakill does not apply.
    expect(result).toBe("LOSS");
  });
});
