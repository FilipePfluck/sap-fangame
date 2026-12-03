import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/event-handler";

describe("Fish", () => {
  it.each([
    { level: 1, expected: [2, 2] },
    { level: 2, expected: [3, 3] },
  ])(
    "gives two random friends +$level/+$level on level-up from level $level",
    ({ level, expected }) => {
      const board = new Board([pet({ type: "Fish", level }), pet(), pet()]);
      const self = LocatedPet.fromIndex(board, 0);
      const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

      new EventHandler(board, ctx).activateFor(Trigger.level_up, [self]);

      expect(board.get(1)?.getStats()).toEqual(expected);
      expect(board.get(2)?.getStats()).toEqual(expected);
    }
  );

  it("no-op when no friends on board", () => {
    const board = new Board([pet({ type: "Fish" })]);
    const self = LocatedPet.fromIndex(board, 0);
    const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

    new EventHandler(board, ctx).activateFor(Trigger.level_up, [self]);

    expect(board.get(0)?.getData()).toMatchObject({
      type: "Fish",
      attack: 1,
      health: 1,
    });
  });
});
