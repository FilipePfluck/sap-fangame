import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";
import { Trigger } from "@/lib/types";
import { LocatedPet } from "@/lib/pets/locatedPet";

describe("Farmer Mouse", () => {
  it.each([
    { level: 1, expected: [2, 1, 1, 1] },
    { level: 2, expected: [2, 2, 1, 1] },
    { level: 3, expected: [2, 2, 2, 1] },
  ])(
    "feeds the nearest $level friends behind a Corncob at $level level",
    ({ level, expected }) => {
      const board = new Board([
        pet({ type: "Farmer Mouse", level }),
        pet(),
        pet(),
        pet(),
        pet(),
      ]);
      const eventHandler = new EventHandler(board, { team: board, level });
      eventHandler.activateFor(Trigger.faint, [LocatedPet.fromIndex(board, 0)]);

      for (let i = 1; i < 4; i++) {
        expect(board.get(i)?.getAttack()).toBe(1);
        expect(board.get(i)?.getHealth()).toBe(expected[i - 1]);
      }
    }
  );

  it("logs a feed trigger", () => {
    const board = new Board([
      pet({ type: "Farmer Mouse" }),
      pet({ type: "Rabbit"}),
    ]);
    const eventHandler = new EventHandler(board, { team: board, level: 1 });
    eventHandler.activateFor(Trigger.faint, [LocatedPet.fromIndex(board, 0)]);

    // Tested with another ability observably activating, rather than by inspecting logged events
    // as logged events are automatically cleaned up in EventHandler.fireAllStoredTriggers()
    expect(board.get(1)?.getHealth()).toBe(3);
  });

  // TODO - Arguably a Corncob test
  it("adds to the lowest stat", () => {
    const board = new Board([
      pet({ type: "Farmer Mouse" }),
      pet({ attack: 2, health: 3 }),
    ]);

    const eventHandler = new EventHandler(board, { team: board, level: 1 });
    eventHandler.activateFor(Trigger.faint, [LocatedPet.fromIndex(board, 0)]);

    expect(board.get(1)?.getStats()).toEqual([3, 3]);
  })
});
