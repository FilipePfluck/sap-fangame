import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { pet } from "@/__tests__/helpers";
import { Apple, BestApple, BetterApple, Cupcake } from "@/lib/foods";
import { Board } from "@/lib/board/board";
import { applyFoodEffect } from "@/lib/foods/food";

describe("Jerboa", () => {
  it.each([
    { level: 1, expected: 2 },
    { level: 2, expected: 3 },
    { level: 3, expected: 4 },
  ])("gives friends +$level/+$level at level $level", ({ level, expected }) => {
    const board = new Board([
      pet({ type: "Jerboa", level }),
      pet(),
      pet(),
      pet(),
      pet(),
    ]);
    applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getStats()).toEqual([2, 2]);
    expect(board.get(1)?.getStats()).toEqual([expected, expected]);
    expect(board.get(2)?.getStats()).toEqual([expected, expected]);
    expect(board.get(3)?.getStats()).toEqual([expected, expected]);
    expect(board.get(4)?.getStats()).toEqual([expected, expected]);
  });

  it.each([{ food: Apple }, { food: BetterApple }, { food: BestApple }])(
    "activates when it eats $food.name",
    ({ food }) => {
      const board = new Board([pet({ type: "Jerboa" }), pet()]);
      applyFoodEffect(food, board, 0, PET_REGISTRY);

      expect(board.get(1)?.getStats()).toEqual([2, 2]);
    }
  );

  it("triggers only once per turn", () => {
    const board = new Board([pet({ type: "Jerboa" }), pet()]);
    applyFoodEffect(Apple, board, 0, PET_REGISTRY);
    applyFoodEffect(Apple, board, 0, PET_REGISTRY);
    applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(1)?.getStats()).toEqual([2, 2]);
  });

  it("ignores non-Apple foods", () => {
    const board = new Board([pet({ type: "Jerboa" }), pet()]);
    applyFoodEffect(Cupcake, board, 0, PET_REGISTRY);

    expect(board.get(1)?.getStats()).toEqual([1, 1]);
  });
});
