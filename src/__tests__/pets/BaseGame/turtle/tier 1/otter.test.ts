import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Otter", () => {
  // TODO - Doesn't require ability to be random to pass
  it.each([
    { level: 1, expectedDiff: 1 },
    { level: 2, expectedDiff: 2 },
    { level: 3, expectedDiff: 3 },
  ])(
    "gives +1 health to $level random friend at level $level",
    ({ level, expectedDiff }) => {
      const board = new Board([
        pet({ type: "Otter", level }),
        pet(),
        pet(),
        pet(),
        pet(),
      ]);
      const initialHP = board
        .getData()
        .map((pet) => pet!.health)
        .reduce((sum = 0, hp) => sum + hp);

      new EventHandler(board, {}).activateFor(Trigger.pet_buy, [
        LocatedPet.fromIndex(board, 0),
      ]);

      const finalHP = board
        .getData()
        .map((pet) => pet!.health)
        .reduce((sum = 0, hp) => sum + hp);

      expect(expectedDiff).toBe(finalHP - initialHP);
    }
  );

  it("no-op when no friends on board", () => {
    const board = new Board([pet({ type: "Otter" })]);
    new EventHandler(board, {}).activateFor(Trigger.pet_buy, [
      LocatedPet.fromIndex(board, 0),
    ]);

    expect(board.get(0)?.getHealth()).toBe(1);
  });
});
