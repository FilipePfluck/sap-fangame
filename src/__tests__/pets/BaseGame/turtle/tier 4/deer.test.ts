import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { ChiliPerk } from "@/lib/perks/tier 5/chili";

describe("Deer", () => {
  it.each([
    { level: 1, attack: 5, health: 3 },
    { level: 2, attack: 10, health: 6 },
    { level: 3, attack: 15, health: 9 },
  ])(
    "summons one $attack/$health Bus with Chili at level $level",
    ({ level, attack, health }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Deer", level })],
        [pet()],
      );

      expect(steps[1].attackerTeam[0]).toMatchObject({ type: "Bus", attack, health, perk: ChiliPerk });
    }
  );
});
