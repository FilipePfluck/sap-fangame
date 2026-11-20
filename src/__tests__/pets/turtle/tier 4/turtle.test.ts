import { describe, it, expect } from "vitest";
import { battleContext, pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";
import { Trigger } from "@/lib/types";
import { simulateBattle } from "@/lib/game/battle";
import { MelonPerk } from "@/lib/perks/melon";

describe("Turtle", () => {
  it.each([
    { level: 1 },
    { level: 2 },
    { level: 3 },
  ])(
    "give Melon to nearest $level friends behind at level $level on faint",
    ({ level }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Turtle", level }), pet(), pet(), pet(), pet()],
        [pet()]
      );

      const expected = [
        MelonPerk,
        level >= 2 ? MelonPerk : null,
        level >= 3 ? MelonPerk : null,
        null,
      ];
      const output = steps[1].attackerTeam.map(p => p.perk);

      expect(output).toEqual(expected);
    }
  );


  it("skips pending faints when giving Melon", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Turtle" }), pet({ health: 0 }), pet(), pet(), pet()],
      [pet()]
    );

    expect(steps[1].attackerTeam.length).toBe(3);
    expect(steps[1].attackerTeam[0].perk?.name).toBe(MelonPerk.name);
  });
});
