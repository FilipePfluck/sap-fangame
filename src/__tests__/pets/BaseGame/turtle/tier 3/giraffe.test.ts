import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { AbilityContext, Trigger } from "@/lib/types";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Giraffe", () => {
  it.each([
    { level: 1, expected: [pet(), pet(), pet({ attack: 2, health: 2 })] },
    {
      level: 2,
      expected: [
        pet(),
        pet({ attack: 2, health: 2 }),
        pet({ attack: 2, health: 2 }),
      ],
    },
    {
      level: 3,
      expected: [
        pet({ attack: 2, health: 2 }),
        pet({ attack: 2, health: 2 }),
        pet({ attack: 2, health: 2 }),
      ],
    },
  ])(
    "gives the nearest $level friend(s) ahead +1/+1 at level $level",
    ({ level, expected }) => {
      const board = new Board([pet(), pet(), pet(), pet({ type: "Giraffe", level })]);
      const self = LocatedPet.fromIndex(board, 3);
      const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

      new EventHandler(board, ctx).activateFor(Trigger.start_of_turn, [self]);

      expect(board.get(0)?.getData()).toMatchObject(expected[0]);
      expect(board.get(1)?.getData()).toMatchObject(expected[1]);
      expect(board.get(2)?.getData()).toMatchObject(expected[2]);
    }
  );

  it("does not buff a friend behind", () => {
    const board = new Board([pet({ type: "Giraffe" }), pet()]);
    const self = LocatedPet.fromIndex(board, 0);
    const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

    new EventHandler(board, ctx).activateFor(Trigger.start_of_turn, [self]);

    expect(board.get(1)?.getStats()).toEqual([1, 1]);
  });
});
