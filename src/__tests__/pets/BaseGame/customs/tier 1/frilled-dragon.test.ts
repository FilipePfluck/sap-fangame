import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";
import { Trigger } from "@/lib/types";

describe("Frilled Dragon", () => {
  it.each([
    { level: 1, expected: [2, 2] },
    { level: 2, expected: [3, 3] },
    { level: 3, expected: [4, 4] },
  ])(
    "gains +$level/+$level per Faint friend at $level level",
    ({ level, expected }) => {
      const board = new Board([
        pet({ type: "Frilled Dragon", level }),
        pet({ type: "Ant" }),
      ]);
      const eventHandler = new EventHandler(board, { team: board, level });
      eventHandler.activateAllFor(Trigger.start_of_battle);

      expect(board.get(0)?.getStats()).toEqual(expected);
    }
  );

  it("gains stats for each faint pet", () => {
    const board = new Board([
      pet({ type: "Frilled Dragon" }),
      pet({ type: "Ant" }),
      pet({ type: "Cricket" }),
      pet({ type: "Farmer Mouse" }),
    ]);

    const eventHandler = new EventHandler(board, { team: board, level: 1 });
    eventHandler.activateAllFor(Trigger.start_of_battle);

    expect(board.get(0)?.getStats()).toEqual([4, 4]);
  });

  it("does not activate for Faint pets activated by OTHER pets", () => {
    const board = new Board([
      pet({ type: "Frilled Dragon" }),
      pet({ type: "Shark" }),
      pet({ type: "Fly" }),
    ]);

    const eventHandler = new EventHandler(board, { team: board, level: 1 });
    eventHandler.activateAllFor(Trigger.start_of_battle);

    expect(board.get(0)?.getStats()).toEqual([1, 1]);
  });
});
