import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Team, Trigger } from "@/lib/types";
import { getFoodCost } from "@/lib/game/costs";
import { FOOD_REGISTRY } from "@/lib/foods";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/pets/pet";
import { LocatedPet } from "@/lib/pets/locatedPet";

describe("Cow", () => {
  it.each([
    { level: 1, food: "Milk" },
    { level: 2, food: "Better Milk" },
    { level: 3, food: "Best Milk" },
  ])(
    "replaces shop food with two free $food at level $level",
    ({ level, food }) => {
      const board = new Board([pet({ type: "Cow", level })]);
      const cow = board.get(0) as PetInstance;
      const shop = makeShop();

      const ctx: AbilityContext = {
        source: new LocatedPet(cow, Team.PLAYER, 0),
        self: new LocatedPet(cow, Team.PLAYER, 0),
        level: cow.getLevel(),
        team: board,
        shop,
      }

      fireTrigger(Trigger.pet_buy, ctx);

      for (const milk of shop.foods) {
        expect(milk).toMatchObject({ type: food, frozen: false });
        expect(getFoodCost(milk, FOOD_REGISTRY[food])).toBe(0);
      }
      expect(shop.foods).toHaveLength(2);
    }
  );
});
