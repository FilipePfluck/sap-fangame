import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { getFoodCost } from "@/lib/game/costs";
import { FOOD_REGISTRY } from "@/lib/foods";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Cow", () => {
  it.each([
    { level: 1, food: "Milk" },
    { level: 2, food: "Better Milk" },
    { level: 3, food: "Best Milk" },
  ])(
    "replaces shop food with two free $food at level $level",
    ({ level, food }) => {
      const board = new Board([pet({ type: "Cow", level })]);
      const shop = makeShop();

      new EventHandler(board, { shop }).activateFor(Trigger.pet_buy, [
        LocatedPet.fromIndex(board, 0),
      ]);


      for (const milk of shop.shopFoods) {
        expect(milk).toMatchObject({ type: food, frozen: false });
        expect(getFoodCost(milk, FOOD_REGISTRY[food])).toBe(0);
      }
      expect(shop.shopFoods).toHaveLength(2);
    }
  );
});
