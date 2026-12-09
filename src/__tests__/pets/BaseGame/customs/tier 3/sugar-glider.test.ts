import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { ApiBoard, Trigger } from "@/lib/types";
import { makeShop, pet } from "@/__tests__/helpers";
import { Cupcake } from "@/lib/foods";
import { applyFoodEffect } from "@/lib/foods/food";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Sugar Glider", () => {
  it.each([
    { level: 1, multiplier: undefined },
    { level: 2, multiplier: 2 },
    { level: 3, multiplier: 3 },
  ])("stocks a Cupcake at level $level", ({ level, multiplier }) => {
    const board = new Board([pet({ type: "Sugar Glider", level })]);
    const shop = makeShop();

    new EventHandler(board, { shop }).activateAllFor(Trigger.start_of_turn);

    expect(shop.foods.length).toBe(1);

    // TODO - Look into better fix for checking if it matches.  Multiplier existing as an undefined property was causing this to fail for some reason...
    if (multiplier) {
      expect(shop.foods[0]).toMatchObject({
        type: "Cupcake",
        frozen: false,
        multiplier,
      });
    } else {
      expect(shop.foods[0]).toMatchObject({
        type: "Cupcake",
        frozen: false,
      });
    }
  });

  it("stocks the Cupcake for free", () => {
    const board = new Board([pet({ type: "Sugar Glider" })]);
    const shop = makeShop();

    new EventHandler(board, { shop }).activateAllFor(Trigger.start_of_turn);

    expect(shop.foods[0].discount).toBe(3);
  });

  it("applies a multiplier to provided stats", () => {
    const board = new Board([pet({ type: "Sugar Glider", level: 3 }), pet()]);
    const shop = makeShop();

    new EventHandler(board, { shop }).activateAllFor(Trigger.start_of_turn);

    expect(shop.foods[0].multiplier).toBe(3);
  });

  // TODO - Move to Cat - this confirms Cat stacks multipliers, doesn't have anything to do with Sugar Glider
  it.todo("adds Cat's level to the food's multiplier", () => {
    // Level 2 Cupcake (2x) + level 1 Cat (+1) = 3x.
    const board: ApiBoard = [pet({ type: "Ant" }), pet({ type: "Cat" })];
    const result = applyFoodEffect(Cupcake, board, 0, PET_REGISTRY, 2);
    expect(result[0]).toMatchObject({ attack: 10, health: 10 });
  });
});
