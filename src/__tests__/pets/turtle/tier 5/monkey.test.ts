import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/game/board";
import { EventHandler } from "@/lib/game/event-handler";
import { Trigger } from "@/lib/types";

describe("Monkey", () => {
  it.each([
    { level: 1, buff: 2, expected: 3 },
    { level: 2, buff: 4, expected: 5 },
    { level: 3, buff: 6, expected: 7 },
  ])(
    "gives the front-most pet, including itself, +$buff/+$buff at level $level",
    ({ level, expected }) => {
      const board = new Board([pet({ type: "Monkey", level }), pet()]);
      new EventHandler(board, {}).activateAllFor(Trigger.end_turn);

      expect(board.get(0)?.getStats()).toMatchObject([expected, expected]);
      expect(board.get(1)?.getStats()).toMatchObject([1, 1]);
    }
  );
});
