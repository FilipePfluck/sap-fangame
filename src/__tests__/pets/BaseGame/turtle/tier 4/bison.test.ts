import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";
import { Trigger } from "@/lib/types";

describe("Bison", () => {
  it.each([
    { level: 1, ability: "+2/+2", expected: 3 },
    { level: 2, ability: "+4/+4", expected: 5 },
    { level: 3, ability: "+6/+6", expected: 7 },
  ])(
    "gains $ability at level $level when it has a level-3 friend",
    ({ level, expected }) => {
      const board = new Board([
        pet({ type: "Bison", level }),
        pet({ level: 3 }),
      ]);
      new EventHandler(board, {}).activateAllFor(Trigger.end_turn);

      expect(board.get(0)?.getStats()).toEqual([expected, expected]);
    }
  );

  it("no-op without a level-3 friend", () => {
    const board = new Board([pet({ type: "Bison" }), pet()]);
    new EventHandler(board, {}).activateAllFor(Trigger.end_turn);

    expect(board.get(0)?.getStats()).toEqual([1, 1]);
  });

  it("no-op if it is the level-3 friend", () => {
    const board = new Board([pet({ type: "Bison", level: 3 }), pet()]);
    new EventHandler(board, {}).activateAllFor(Trigger.end_turn);

    expect(board.get(0)?.getStats()).toEqual([1, 1]);
  });

  it("only the first Bison on the board applies the buff", () => {
    const board = new Board([
      pet({ type: "Bison" }),
      pet({ type: "Bison" }),
      pet({ level: 3 }),
    ]);
    new EventHandler(board, {}).activateAllFor(Trigger.end_turn);

    expect(board.get(0)?.getStats()).toEqual([3, 3]);
    expect(board.get(1)?.getStats()).toEqual([1, 1]);
  });
});
