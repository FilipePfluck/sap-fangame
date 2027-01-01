import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";
import { Trigger } from "@/lib/types";
import { LocatedPet } from "@/lib/pets/locatedPet";

describe("Weevil", () => {
  it.each([
    { level: 1, expected: 2 },
    { level: 2, expected: 3 },
    { level: 3, expected: 4 },
  ])(
    "gives +$level temporary attack to fed friendly at $level level",
    ({ level, expected }) => {
      const board = new Board([pet({ type: "Weevil", level })]);
      const eventHandler = new EventHandler(board, { team: board, level });
      eventHandler.activateFor(Trigger.ate_food, [LocatedPet.fromIndex(board, 0)]);

      expect(board.get(0)?.getStats()).toEqual([expected, 1]);
      expect(board.get(0)?.getTempStats()).toEqual([expected - 1, 0]);
    }
  );

  it("works 3 times per turn", () => {
    const board = new Board([pet({ type: "Weevil" })]);
    const eventHandler = new EventHandler(board, { team: board, level: 1 });
    const locatedPet = LocatedPet.fromIndex(board, 0);
    expect(board.get(0)?.getStats()).toEqual([1, 1]);
    expect(board.get(0)?.getTempStats()).toEqual([0, 0]);

    eventHandler.activateFor(Trigger.ate_food, [locatedPet]);
    eventHandler.activateFor(Trigger.ate_food, [locatedPet]);
    eventHandler.activateFor(Trigger.ate_food, [locatedPet]);
    expect(board.get(0)?.getStats()).toEqual([4, 1]);
    expect(board.get(0)?.getTempStats()).toEqual([3, 0]);

    eventHandler.activateFor(Trigger.ate_food, [locatedPet]);
    expect(board.get(0)?.getStats()).toEqual([4, 1]);
    expect(board.get(0)?.getTempStats()).toEqual([3, 0]);
  });

  it("works on other pets", () => {
    const board = new Board([pet({ type: "Weevil" }), pet()]);
    const eventHandler = new EventHandler(board, { team: board, level: 1 });
    const locatedPet = LocatedPet.fromIndex(board, 1);
    expect(board.get(1)?.getStats()).toEqual([1, 1]);
    expect(board.get(1)?.getTempStats()).toEqual([0, 0]);

    eventHandler.activateFor(Trigger.ate_food, [locatedPet]);
    expect(board.get(1)?.getStats()).toEqual([2, 1]);
    expect(board.get(1)?.getTempStats()).toEqual([1, 0]);
  });
});
