import { describe, it, expect } from "vitest";
import { pet, registryWith } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { PET_REGISTRY } from "@/lib/pets";
import { getMinimumXpFor } from "@/lib/game/board";

describe("Whale", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "releases the nearest friend ahead at Whale level $level without its perk",
    ({ level }) => {
      const { steps } = simulateBattle(
        [pet(), pet({ type: "Flamingo" }), pet({ type: "Whale", level })],
        [pet({ health: 50 })],
      );

      expect(steps[1].attackerTeam[0]).toMatchObject({
        type: "Whale",
        attack: 2,
        health: 2,
      });
      expect(steps[3].attackerTeam[0]).toMatchObject({
        type: "Flamingo",
        attack: 1,
        health: 1,
        xp: getMinimumXpFor(level),
      })
    }
  );

  // Need a way to level in battle first
  it.todo(
    "releases at the level Whale swallowed at, not the level it faints at",
    () => {}
  );

  it("does not swallow the friend behind when there is no friend ahead", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Whale" }),
        pet({ type: "Cricket" }),
      ],
      [pet({  health: 50 })],
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({ type: "Cricket" });
  });

  it("swallows and releases a second friend, at level 1, with a level 1 Tiger behind", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Whale", level: 2 }),
        pet({ type: "Tiger" }),
      ],
      [pet()]
    );

    expect(steps[1].attackerTeam.slice(0, 2)).toMatchObject([
      { type: "Fish", level: 2 },
      { type: "Ant", level: 1 },
    ]);
  });
});
