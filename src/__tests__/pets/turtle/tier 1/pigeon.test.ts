import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/game/pet";

describe("Pigeon", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "adds $level Bread Crumbs to shop at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Pigeon", level })]);
      const pigeon = board.getByIndex(0) as PetInstance;
      const shop = makeShop();

      const ctx: AbilityContext = {
        source: pigeon,
        team: board,
        level: pigeon.getLevel(),
        shop,
      }

      fireTrigger(Trigger.sell, ctx);

      expect(shop.shopFoods).toHaveLength(level);
      for (const food of shop.shopFoods) {
        expect(food.type).toBe("Bread Crumbs");
        expect(food.frozen).toBe(false);
      }
    }
  );
});
