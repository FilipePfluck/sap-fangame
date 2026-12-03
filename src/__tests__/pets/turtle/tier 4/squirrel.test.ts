import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { getFoodCost } from "@/lib/game/costs";
import { FOOD_REGISTRY } from "@/lib/foods";
import { Board } from "@/lib/game/board";
import { Trigger } from "@/lib/types";
import { EventHandler } from "@/lib/game/event-handler";

describe("Squirrel", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "discounts all shop food by $level gold at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Squirrel", level })]);
      const shop = makeShop([], ["Apple", "Pear"]);

      new EventHandler(board, { shop }).activateAllFor(Trigger.start_of_turn);

      expect(shop.foods[0].discount).toEqual(level);
      expect(shop.foods[1].discount).toEqual(level);
    }
  );

  it("does not discount shop pets", () => {
    const board = new Board([pet({ type: "Squirrel" })]);
    const shop = makeShop(["Ant"]);

    new EventHandler(board, { shop }).activateAllFor(Trigger.start_of_turn);

    expect(shop.pets[0].discount).toBeUndefined();
  });

  it("stacks with a second Squirrel", () => {
    const board = new Board([
      pet({ type: "Squirrel" }),
      pet({ type: "Squirrel" }),
    ]);
    const shop = makeShop([], ["Apple"]);

    new EventHandler(board, {  shop }).activateAllFor(Trigger.start_of_turn);

    console.log(shop.foods);
    expect(shop.foods[0].discount).toBe(2);
  });

  it("does not make food cheaper than 0", () => {
    const board = new Board([pet({ type: "Squirrel", level: 2 })]);
    const shop = makeShop([], ["Apple", "Pill"]);
    new EventHandler(board, { shop }).activateAllFor(Trigger.start_of_turn);

    expect(getFoodCost(shop.foods[0], FOOD_REGISTRY["Apple"])).toBe(1);
    expect(getFoodCost(shop.foods[1], FOOD_REGISTRY["Pill"])).toBe(0);
  });

  it("mutates the shop it was given", () => {
    const board = new Board([pet({ type: "Squirrel" })]);
    const shop = makeShop([], ["Apple"]);
    new EventHandler(board, { shop }).activateAllFor(Trigger.start_of_turn);

    expect(shop.foods[0].discount).not.toBeUndefined();
  });

  it("has no effect when there is no Squirrel", () => {
    const board = new Board([pet({ type: "Swan" })]);
    const shop = makeShop([], ["Apple"]);
    new EventHandler(board, { shop }).activateAllFor(Trigger.start_of_turn);

    expect(shop.foods[0].discount).toBeUndefined();
  });
});
