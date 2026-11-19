import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { fireStartOfTurn } from "@/lib/game/shop-ability";
import { getFoodCost } from "@/lib/game/costs";
import { FOOD_REGISTRY } from "@/lib/foods";
import { Board } from "@/lib/game/board";

describe("Squirrel", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "discounts all shop food by $level gold at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Squirrel", level })]);
      const shop = makeShop([], ["Apple", "Pear"]);
      const { shop: result } = fireStartOfTurn(
        board,
        shop,
      );

      const shopDiscounts = result.shopFoods.map((food) => food.discount);
      expect(shopDiscounts).toEqual([level, level]);
    }
  );

  it("does not discount shop pets", () => {
    const board = new Board([pet({ type: "Squirrel" })]);
    const shop = makeShop(["Ant"]);
    const { shop: result } = fireStartOfTurn(
      board,
      shop,
    );

    expect(result.shopPets[0].discount).toBeUndefined();
  });

  it("stacks with a second Squirrel", () => {
    const board = new Board([
      pet({ type: "Squirrel" }),
      pet({ type: "Squirrel" }),
    ]);
    const { shop: result } = fireStartOfTurn(
      board,
      makeShop([], ["Apple"]),
    );

    expect(result.shopFoods[0].discount).toBe(2);
  });

  it("does not make food cheaper than 0", () => {
    const board = new Board([pet({ type: "Squirrel", level: 2 })]);
    const { shop } = fireStartOfTurn(
      board,
      makeShop([], ["Apple", "Pill"]),
    );

    expect(getFoodCost(shop.shopFoods[0], FOOD_REGISTRY["Apple"])).toBe(1);
    expect(getFoodCost(shop.shopFoods[1], FOOD_REGISTRY["Pill"])).toBe(0);
  });

  it("does not mutate the shop it was given", () => {
    const shop = makeShop([], ["Apple"]);
    fireStartOfTurn(
      new Board([pet({ type: "Squirrel" })]),
      shop,
    );

    expect(shop.shopFoods[0].discount).toBeUndefined();
  });

  it("has no effect when there is no Squirrel", () => {
    const board = new Board([pet({ type: "Swan" })]);
    const { shop } = fireStartOfTurn(
      board,
      makeShop([], ["Apple"]),
    );

    expect(shop.shopFoods[0].discount).toBeUndefined();
  });
});
