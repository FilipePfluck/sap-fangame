import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";

describe("Fly", () => {
  it.each([
    { level: 1, stats: 4 },
    { level: 2, stats: 8 },
    { level: 3, stats: 12 },
  ])(
    "summons a $stats/$stats Zombie Fly at level $level",
    ({ level, stats }) => {
      const { steps } = simulateBattle(
        [pet(), pet({ type: "Fly", level })],
        [pet()]
      );

      console.log(steps[1].attackerTeam)
      expect(steps[1].attackerTeam[0]).toMatchObject({
        type: "Zombie Fly",
        attack: stats,
        health: stats,
      });
    }
  );

  it("waits until Rooster's Chick leaves room, then summons a Zombie Fly", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Rooster", attack: 2 }),
        pet({ type: "Fly" }),
        pet(),
        pet(),
        pet(),
      ],
      [pet({ health: 50 })]
    );

    expect(
      steps[1].attackerTeam.some((friend) => friend.type === "Zombie Fly")
    ).toBe(false);
    expect(steps[1].attackerTeam[0].type).toBe("Chick");
    expect(
      steps[2].attackerTeam.filter((friend) => friend.type === "Zombie Fly")
    ).toHaveLength(1);
  });

  it("works at most three times", () => {
    const { steps } = simulateBattle(
      [pet(), pet(), pet(), pet(), pet({ type: "Fly" })],
      [pet({ attack: 4, health: 50 })]
    );

    // One per fainted Sloth until the limit; a Zombie Fly fainting never
    // activates Fly, and the fourth Sloth gets none.
    expect(
      steps.filter((step) => step.attackerTeam[0]?.type === "Zombie Fly")
    ).toHaveLength(3);
  });

  it("suppresses Fly ability for Zombie Fly faints", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Zombie Fly" }),
        pet({ type: "Fly" }),
      ],
      [pet()]
    );

    expect(steps[1].attackerTeam[0].type).not.toBe("Zombie Fly");
  });
});
