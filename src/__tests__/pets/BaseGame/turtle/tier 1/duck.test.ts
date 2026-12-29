import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Duck", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "increments shop health for all current shop pets by $level at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Duck", level })]);
      const self = LocatedPet.fromIndex(board, 0);
      const shop = makeShop(["Sloth", "Ant", "Beaver", "Badger", "Bison"]);
      const ctx: Partial<AbilityContext> = { level: self.pet.getLevel(), shop };

      new EventHandler(board, ctx).activateFor(Trigger.sell, [self]);

      for (const shopPet of shop.shopPets) expect(shopPet.tempHealthBonus).toBe(level);
    }
  );

  it("stacks tempHealthBonus additively", () => {
    const board = new Board([pet({ type: "Duck" })]);
    const self = LocatedPet.fromIndex(board, 0);
    const shop = makeShop(["Sloth", "Ant", "Beaver", "Badger", "Bison"]);
    const ctx: Partial<AbilityContext> = { level: self.pet.getLevel(), shop };

    new EventHandler(board, ctx).activateFor(Trigger.sell, [self]);
    expect(shop.shopPets[0].tempHealthBonus).toBe(1);

    new EventHandler(board, ctx).activateFor(Trigger.sell, [self]);
    expect(shop.shopPets[0].tempHealthBonus).toBe(2);
  });
});
