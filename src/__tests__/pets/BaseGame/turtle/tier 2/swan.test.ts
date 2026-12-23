import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Swan", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "gives +$level gold at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Swan", level })]);
      const eventHandler = new EventHandler(board, {});
      eventHandler.activateFor(
        Trigger.start_of_turn,
        [LocatedPet.fromIndex(board, 0)]
      );

      expect(eventHandler.getGold()).toBe(level);
    }
  );

  it("adds to existing extra gold", () => {
    const board = new Board([pet({ type: "Swan", level: 2 })]);
    const eventHandler = new EventHandler(board, { gold: { delta: 3 } });
    eventHandler.activateFor(Trigger.start_of_turn, [
      LocatedPet.fromIndex(board, 0),
    ]);

    expect(eventHandler.getGold()).toBe(5);
  })
});
