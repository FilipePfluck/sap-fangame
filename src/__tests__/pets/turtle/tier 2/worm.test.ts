import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { getFoodCost } from "@/lib/game/costs";
import { FOOD_REGISTRY } from "@/lib/foods";
import { Board } from "@/lib/game/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { AbilityContext, Trigger } from "@/lib/types";
import { EventHandler } from "@/lib/game/event-handler";

describe("Worm", () => {
  it.each([
    { level: 1, food: "Apple" },
    { level: 2, food: "Better Apple" },
    { level: 3, food: "Best Apple" },
  ])("stocks one 2-gold $food at level $level", ({ level, food }) => {
    const board = new Board([pet({ type: "Worm", level })]);
    const self = LocatedPet.fromIndex(board, 0);
    const shop = makeShop();
    const ctx: Partial<AbilityContext> = { level: self.pet.getLevel(), shop };

    new EventHandler(board, ctx).activateFor(Trigger.start_of_turn, [self]);

    const stockedFood = shop.foods[0];

    expect(stockedFood).toMatchObject({ type: food, discount: 1 });
    expect(getFoodCost(stockedFood, FOOD_REGISTRY[food])).toBe(2);
  });
});
