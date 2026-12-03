import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/game/board";
import { EventHandler } from "@/lib/game/event-handler";
import { Trigger } from "@/lib/types";

describe("Snail", () => {
  it.each([
    { level: 1, expected: 2 },
    { level: 2, expected: 3 },
    { level: 3, expected: 4 },
  ])(
    "gives 3 nearest friends ahead +$level attack at level $level after a loss",
    ({ level, expected }) => {
      const board = new Board([pet(), pet(), pet(), pet(), pet({ type: "Snail", level })]);
      new EventHandler(board, { lastBattleResult: "LOSS" }).activateAllFor(
        Trigger.end_turn
      );

      expect(board.get(0)?.getAttack()).toBe(1);
      expect(board.get(1)?.getAttack()).toBe(expected);
      expect(board.get(2)?.getAttack()).toBe(expected);
      expect(board.get(3)?.getAttack()).toBe(expected);
      expect(board.get(4)?.getAttack()).toBe(1);
    }
  );

  it("no-op when the last battle was not a loss", () => {
    const board = new Board([pet(), pet({ type: "Snail" })]);
    new EventHandler(board, { lastBattleResult: "DRAW" }).activateAllFor(
      Trigger.end_turn
    );

    expect(board.get(0)?.getAttack()).toBe(1);
  });
});
