import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { fireEndOfTurn } from "@/lib/game/shop-ability";
import { Board } from "@/lib/game/board";

describe("Monkey", () => {
  it.each([
    { level: 1, buff: 2, expected: 3 },
    { level: 2, buff: 4, expected: 5 },
    { level: 3, buff: 6, expected: 7 },
  ])(
    "gives the front-most pet, including itself, +$buff/+$buff at level $level",
    ({ level, expected }) => {
      const board = new Board([pet({ type: "Monkey", level }), pet()]);
      const { board: result } = fireEndOfTurn(
        board,
        makeShop(),
        "WIN",
      );

      expect(result.getByIndex(0)?.getStats()).toMatchObject([expected, expected]);
      expect(result.getByIndex(1)?.getStats()).toMatchObject([1, 1]);
    }
  );
});
