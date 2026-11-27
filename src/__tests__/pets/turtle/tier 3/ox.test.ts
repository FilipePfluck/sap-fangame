import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";
import { Trigger } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/tier 6/melon";

describe("Ox", () => {
  it.skip.each([
    { level: 1, friendAhead: pet() },
    { level: 2, friendAhead: pet({ perk: HoneyPerk }) },
  ])(
    "gains Melon and +1 attack when its friend ahead faints $level times at level $level",
    ({ level, friendAhead }) => {
      const { steps } = simulateBattle(
        [
          friendAhead,
          pet({ type: "Ox", level }),
        ],
        [pet()],
        PET_REGISTRY
      );

      const lastStep = steps.length - 1;
      expect(steps[lastStep].attackerTeam[0]).toMatchObject({
        type: "Ox",
        attack: 2,
        health: 1,
        perk: MelonPerk
      })
    }
  );

  // TODO - Broken because fainting pet is incorrectly recording index = 1 for some reason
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
      [pet({ perk: HoneyPerk }), pet({ type: "Ox" })],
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
