import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";
import { Trigger } from "@/lib/types";

describe("Moth", () => {
  it.each([
    { level: 1, expected: 2 },
    { level: 2, expected: 4 },
    { level: 3, expected: 6 },
  ])(
    "gives +$expected attack to front-most friendly at start of battle at $level level",
    ({ level, expected }) => {
      const board = new Board([pet({ type: "Moth", level, attack: 0 })]);
      const eventHandler = new EventHandler(board, { team: board, level });
      eventHandler.activateAllFor(Trigger.start_of_battle);

      expect(board.get(0)?.getStats()).toEqual([expected, 1]);
    }
  );
});
