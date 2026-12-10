import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { getFoodCost } from "@/lib/game/costs";
import { FOOD_REGISTRY } from "@/lib/foods";
import { Board } from "@/lib/board/board";
import { Trigger } from "@/lib/types";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Worm", () => {
  it.each([
    { level: 1, food: "Apple" },
    { level: 2, food: "Better Apple" },
    { level: 3, food: "Best Apple" },
  ])("stocks one 2-gold $food at level $level", ({ level, food }) => {
    const board = new Board([pet({ type: "Worm", level })]);
    const shop = makeShop();

    new EventHandler(board, { shop }).activateAllFor(Trigger.start_of_turn);

    const stockedFood = shop.shopFoods[0];

    expect(stockedFood).toMatchObject({ type: food, discount: 1 });
    expect(getFoodCost(stockedFood, FOOD_REGISTRY[food])).toBe(2);
  });
});
