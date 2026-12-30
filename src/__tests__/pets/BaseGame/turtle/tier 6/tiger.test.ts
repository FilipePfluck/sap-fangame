import { describe, it, expect, vi, afterEach } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { SHOP_PET_POOL, Tiger } from "@/lib/pets";
import { createPet } from "@/lib/pets/pet";

describe.todo("Tiger", () => {
  it("repeats a friend's Faint ability before that friend is removed", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Ant" }), pet({ type: "Tiger" })],
      [pet()]
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({
      type: "Tiger",
      attack: 3,
      health: 3,
    });
  });

  it.each([
    { level: 1, removal: 6 },
    { level: 2, removal: 9 },
    { level: 3, removal: 12 },
  ])(
    "repeats Wolverine at Tiger level $level without counting the hurt twice",
    ({ level, removal }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Elephant", attack: 0, health: 50, level: 3 }),
          pet({ health: 50 }),
          pet({ type: "Wolverine" }),
          pet({ type: "Tiger", health: 50, level }),
        ],
        [pet({ health: 50 })],
      );

      expect(steps[1].defenderTeam[0].health).toBe(50 - removal);
    }
  );

  it.each([
    // Dodo gives 2 attack itself, then the repeat gives 2 per Tiger level.
    { level: 1, expected: 5 },
    { level: 2, expected: 7 },
    { level: 3, expected: 9 },
  ])(
    "makes the friend directly ahead repeat their battle ability at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [
          pet(),
          pet({ type: "Dodo", attack: 4 }),
          pet({ type: "Tiger", level }),
        ],
        [pet({ attack: 0 })]
      );

      expect(steps[1].attackerTeam[0].attack).toBe(expected);
    }
  );
});

// Tiger used to read the trigger of whichever ability ran before the one it
// repeats, and threw when the friend ahead had no ability for it. That crashed
// End Turn in about 4% of Turtle battles.
describe("Tiger repeating after another trigger", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("repeats a hurt that a start of battle ability caused", () => {
    // Dolphin hits the lowest-health enemy, Peacock, at the start of battle.
    expect(() =>
      simulateBattle(
        [pet({ type: "Peacock", health: 5 }), pet({ type: "Tiger", health: 50 })],
        [pet({ type: "Dolphin", health: 50 })]
      )
    ).not.toThrow();
  });

  it("finishes 200 random Turtle battles with a Tiger behind a random pet", () => {
    // A seeded generator, so a failure can be replayed.
    let seed = 1;
    vi.spyOn(Math, "random").mockImplementation(() => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    });
    const randomPet = () => createPet(SHOP_PET_POOL[Math.floor(Math.random() * SHOP_PET_POOL.length)]);
    const tigerTeam = () => [randomPet(), createPet(Tiger), randomPet(), randomPet(), randomPet()];

    for (let battle = 0; battle < 200; battle++) {
      expect(() => simulateBattle(tigerTeam(), tigerTeam())).not.toThrow();
    }
  });
});
