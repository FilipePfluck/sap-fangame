import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { fireEndOfTurn } from "@/lib/game/shop-ability";
import { Board } from "@/lib/game/board";

describe("Snail", () => {
  it.each([
    { level: 1, expected: 2 },
    { level: 2, expected: 3 },
    { level: 3, expected: 4 },
  ])(
    "gives 3 nearest friends ahead +$level attack at level $level after a loss",
    ({ level, expected }) => {
      const board = new Board([pet(), pet(), pet(), pet(), pet({ type: "Snail", level })]);
      const { board: result } = fireEndOfTurn(
        board,
        makeShop(),
        "LOSS"
      );

      expect(result.getByIndex(0)?.getAttack()).toBe(1);
      expect(result.getByIndex(1)?.getAttack()).toBe(expected);
      expect(result.getByIndex(2)?.getAttack()).toBe(expected);
      expect(result.getByIndex(3)?.getAttack()).toBe(expected);
    }
  );

  it("no-op when the last battle was not a loss", () => {
    const friend = pet();
    const snail = pet({ type: "Snail" });
    const board = new Board([friend, snail]);
    const { board: result } = fireEndOfTurn(
      board,
      makeShop(),
      "WIN"
    );
    expect(result.getByIndex(0)?.getAttack()).toBe(1);
  });

  it("buffs only the friends that exist when fewer than 3 are ahead", () => {
    const friend = pet();
    const snail = pet({ type: "Snail" });
    const board = new Board([friend, snail]);
    const { board: result } = fireEndOfTurn(
      board,
      makeShop(),
      "LOSS"
    );

    expect(result.getByIndex(0)?.getAttack()).toBe(2);
  });
});
