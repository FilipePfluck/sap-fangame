import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/tier 6/melon";

describe("Ox", () => {
  it.each([
    { level: 1, expected: { attack: 2, perk: MelonPerk } },
    { level: 2, expected: { attack: 3, perk: MelonPerk } },
  ])(
    "gains Melon and +1 attack when its friend ahead faints $level times at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Deer" }),
          pet({ type: "Ox", level }),
          pet(),
          pet(),
          pet({ type: "Fly" }),
        ],
        [pet({ attack: 50, health: 50 })]
      );

      expect(steps[2].attackerTeam[1]).toMatchObject({
        type: "Ox",
        ...expected,
      });
    }
  );

  it("does not trigger when a friend further ahead faints", () => {
    const { steps } = simulateBattle(
      [pet(), pet(), pet({ type: "Ox" })],
      [pet()]
    );

    expect(steps[1].attackerTeam[1]).toMatchObject({
      type: "Ox",
      attack: 1,
      perk: null,
    });
    expect(steps[1].attackerTeam[1].perk).toBeNull();
  });

  it("works once per turn in battle", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Cricket" }), pet({ type: "Ox" })],
      [pet(), pet()]
    );

    expect(steps[2].attackerTeam[0]).toMatchObject({ type: "Ox", attack: 2, perk: MelonPerk });
  });

  it("does not trigger in battle after triggering in the shop that turn", () => {
    const { steps } = simulateBattle(
      [
        pet(),
        pet({
          type: "Ox",
          abilityActivationsThisTurn: { [Trigger.faint]: 1 },
        }),
      ],
      [pet()]
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({
      type: "Ox",
      attack: 1,
      perk: null,
    });
  });
});
