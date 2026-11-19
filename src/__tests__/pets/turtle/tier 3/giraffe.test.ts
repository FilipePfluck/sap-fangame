import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { fireStartOfTurn } from "@/lib/game/shop-ability";
import { Board } from "@/lib/game/board";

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
      const { board: result } = fireStartOfTurn(
        board,
        makeShop()
      );

      expect(result.getByIndex(0)?.getData()).toMatchObject(expected[0]);
      expect(result.getByIndex(1)?.getData()).toMatchObject(expected[1]);
      expect(result.getByIndex(2)?.getData()).toMatchObject(expected[2]);
    }
  );

  it("does not buff a friend behind", () => {
    const board = new Board([pet({ type: "Giraffe" }), pet()]);
    const { board: result } = fireStartOfTurn(
      board,
      makeShop()
    );

    expect(result.getByIndex(1)?.getStats()).toEqual([1, 1]);
  });
});
