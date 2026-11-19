import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { fireEndOfTurn } from "@/lib/game/shop-ability";
import { Board } from "@/lib/game/board";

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
      const { board: result } = fireEndOfTurn(
        board,
        makeShop(),
        "WIN"
      );

      expect(result.getByIndex(0)?.getStats()).toEqual([expected, expected]);
    }
  );

  it("no-op without a level-3 friend", () => {
    const bison = pet({ type: "Bison" });
    const friend = pet();
    const board = new Board([bison, friend]);
    const { board: result } = fireEndOfTurn(
      board,
      makeShop(),
      "WIN"
    );

    expect(result.getByIndex(0)?.getStats()).toEqual([1, 1]);
  });

  it("no-op if it is the level-3 friend", () => {
    const board = new Board([pet({ type: "Bison", level: 3 })]);
    const { board: result } = fireEndOfTurn(
      board,
      makeShop(),
      "WIN"
    );

    expect(result.getByIndex(0)?.getStats()).toEqual([1, 1]);
  });

  it("only the first Bison on the board applies the buff", () => {
    const board = new Board([
      pet({ type: "Bison" }),
      pet({ type: "Bison" }),
      pet({ level: 3 }),
    ]);
    const { board: result } = fireEndOfTurn(
      board,
      makeShop(),
      "WIN"
    );

    expect(result.getByIndex(0)?.getStats()).toEqual([3, 3]);
    expect(result.getByIndex(1)?.getStats()).toEqual([1, 1]);
  });
});
