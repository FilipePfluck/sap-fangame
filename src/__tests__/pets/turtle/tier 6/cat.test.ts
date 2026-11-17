import { describe, it, expect } from "vitest";
import { applyFoodEffect } from "@/lib/game/food";
import { fireBoardShopAbility } from "@/lib/game/shop-ability";
import { PET_REGISTRY } from "@/lib/pets";
import { Apple, Sushi } from "@/lib/foods";
import { Chocolate } from "@/lib/foods/chocolate";
import { MeatBone } from "@/lib/foods/meat-bone";
import { Trigger } from "@/lib/types";
import { EMPTY_SHOP, pet } from "@/__tests__/helpers";
import { Board } from "@/lib/game/board";

describe("Cat", () => {
  it.each([
    { level: 1, expected: 3 },
    { level: 2, expected: 4 },
    { level: 3, expected: 5 },
  ])("multiplies shop food stats at level $level", ({ level, expected }) => {
    const board = new Board([pet({ type: "Ant" }), pet({ type: "Cat", level })]);
    const result = applyFoodEffect(Apple, board, 0, PET_REGISTRY);
    expect(result.getByIndex(0)?.getStats()).toMatchObject([expected, expected]);
  });

  it("stacks levels across Cats", () => {
    const board = new Board([
      pet({ type: "Ant" }),
      pet({ type: "Cat", level: 1 }),
      pet({ type: "Cat", level: 3 }),
    ]);
    const result = applyFoodEffect(Apple, board, 0, PET_REGISTRY);
    expect(result.getByIndex(0)?.getStats()).toMatchObject([6, 6]);
  });

  it("works 2 times per turn", () => {
    let board = new Board([pet({ type: "Ant" }), pet({ type: "Cat" })]);
    for (let i = 0; i < 3; i++) board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.getByIndex(0)?.getStats()).toMatchObject([6, 6]);
  });

  it("resets its uses at start of turn", () => {
    let board = new Board([
      pet({ type: "Ant" }),
      pet({ type: "Cat", abilityActivationsThisTurn: { [Trigger.food_bought]: 2 } }),
    ]);
    board = fireBoardShopAbility(
      Trigger.start_of_turn,
      board,
      EMPTY_SHOP,
      PET_REGISTRY
    ).board;
    board = applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.getByIndex(0)?.getStats()).toMatchObject([3, 3]);
  });

  it("multiplies every pet Sushi feeds", () => {
    const board = new Board([pet({ type: "Ant" }), pet({ type: "Fish" }), pet({ type: "Cat" })]);
    const result = applyFoodEffect(Sushi, board, undefined, PET_REGISTRY);

    expect(result.getByIndex(0)?.getStats()).toMatchObject([3, 3]);
    expect(result.getByIndex(1)?.getStats()).toMatchObject([3, 3]);
  });

  it("spends one use on Sushi", () => {
    const board = new Board([pet({ type: "Ant" }), pet({ type: "Fish" }), pet({ type: "Cat" })]);
    const result = applyFoodEffect(Sushi, board, undefined, PET_REGISTRY);

    expect(result.getByIndex(2)?.getData().abilityActivationsThisTurn).toEqual({ [Trigger.food_bought]: 1 });
  });

  it("does not multiply Chocolate", () => {
    const board = new Board([pet({ type: "Ant" }), pet({ type: "Cat" })]);
    const result = applyFoodEffect(Chocolate, board, 0, PET_REGISTRY);

    expect(result.getByIndex(0)?.getData()).toMatchObject({ attack: 2, health: 2, xp: 1 });
  });

  it.each([
    { food: Chocolate, name: "Chocolate" },
    { food: MeatBone, name: "Meat Bone" },
  ])("spends no use on $name", ({ food }) => {
    const board = new Board([pet({ type: "Ant" }), pet({ type: "Cat" })]);
    const result = applyFoodEffect(food, board, 0, PET_REGISTRY);

    expect(result.getByIndex(1)?.getData().abilityActivationsThisTurn).toEqual({});
  });

  // TODO - Nothing feeds food outside the shop yet (in battle or from other pets)
  it.skip("does not multiply food that wasn't bought from the shop", () => {});
});
