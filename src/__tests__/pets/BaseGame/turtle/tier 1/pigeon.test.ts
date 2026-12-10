import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Pigeon", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "adds $level Bread Crumbs to shop at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Pigeon", level })]);
      const self = LocatedPet.fromIndex(board, 0);
      const shop = makeShop();
      const ctx: Partial<AbilityContext> = { level: self.pet.getLevel(), shop };

      new EventHandler(board, ctx).activateFor(Trigger.sell, [self]);

      expect(shop.shopFoods).toHaveLength(level);
      for (const food of shop.shopFoods) {
        expect(food.type).toBe("Bread Crumbs");
        expect(food.frozen).toBe(false);
      }
    }
  );
});
