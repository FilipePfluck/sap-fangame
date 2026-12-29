import { describe, it, expect } from "vitest";
import { Apple } from "@/lib/foods";
import { pet } from "@/__tests__/helpers";
import { applyFoodEffect } from "@/lib/foods/food";
import { PET_REGISTRY } from "@/lib/pets";
import { Board } from "@/lib/board/board";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";

describe("Flounder", () => {
  it("does not transform after 1 food", () => {
    const board = new Board([pet({ type: "Flounder" })]);
    applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getType()).toBe("Flounder");
  });

  it("does not transform for friend fed", () => {
    const board = new Board([pet({ type: "Flounder" }), pet()]);
    applyFoodEffect(Apple, board, 1, PET_REGISTRY);
    applyFoodEffect(Apple, board, 1, PET_REGISTRY);

    expect(board.get(0)?.getType()).toBe("Flounder");
  });

  it("transforms into an Adult Flounder after 2 food", () => {
    let board = new Board([pet({ type: "Flounder" })]);
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getType()).toBe("Adult Flounder");
  });

  it("keeps its stats on transform", () => {
    let board = new Board([pet({ type: "Flounder", attack: 2, health: 4 })]);
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getStats()).toMatchObject([4, 6]);
  });

  it("keeps its perk on transform", () => {
    let board = new Board([pet({ type: "Flounder", perk: HoneyPerk })]);
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getPerk()).toEqual(HoneyPerk);
  });

  it("keeps its level", () => {
    let board = new Board([pet({ type: "Flounder", xp: 3 })]);
    const initialLevel = board.get(0)?.getLevel();
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getLevel()).toEqual(initialLevel);
  });

  it("loses progress to next level", () => {
    let board = new Board([pet({ type: "Flounder", xp: 3 })]);
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getXp()).toEqual(2);
  })

  it.each([
    { level: 1, expected: { xp: 1, attack: 2, health: 2 } },
    { level: 2, expected: { xp: 2, attack: 3, health: 3 } },
    { level: 3, expected: { xp: 3, attack: 4, health: 4 } },
  ])("gives $level XP to the two back-most friends", ({ level, expected }) => {
    let board = new Board([
      pet(),
      pet({ type: "Flounder", level }),
      pet(),
      pet(),
      pet(),
    ]);
    board = applyFoodEffect(Apple, board, 1, PET_REGISTRY);
    board = applyFoodEffect(Apple, board, 1, PET_REGISTRY);

    expect(board.get(0)?.getData()).toMatchObject({
      attack: 1,
      health: 1,
      xp: 0,
    });
    expect(board.get(2)?.getData()).toMatchObject({
      attack: 1,
      health: 1,
      xp: 0,
    });
    expect(board.get(3)?.getData()).toMatchObject(expected);
    expect(board.get(4)?.getData()).toMatchObject(expected);
  });
});
