import { describe, it, expect } from "vitest";
import { makeShop, pet, petInstance } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Team, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { LocatedPet } from "@/lib/pets/locatedPet";

describe("Duck", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "increments shop health for all current shop pets by $level at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Duck", level })]);
      const shop = makeShop(["Sloth", "Ant", "Beaver", "Badger", "Bison"]);

      const ctx: AbilityContext = {
        self: LocatedPet.fromIndex(board, 0),
        source: LocatedPet.fromIndex(board, 0),
        team: board,
        level: board.get(0)!.getLevel(),
        shop,
      };

      fireTrigger(Trigger.sell, ctx);

      for (const shopPet of shop.pets) expect(shopPet.tempHealthBonus).toBe(level);
    }
  );

  it("stacks tempHealthBonus additively", () => {
    const board = new Board([pet({ type: "Duck" })]);
    const shop = makeShop(["Sloth", "Ant", "Beaver", "Badger", "Bison"]);

    const ctx: AbilityContext = {
      self: LocatedPet.fromIndex(board, 0),
      source: LocatedPet.fromIndex(board, 0),
      team: board,
      level: board.get(0)!.getLevel(),
      shop,
    };

    fireTrigger(Trigger.sell, ctx);
    expect(shop.pets[0].tempHealthBonus).toBe(1);

    fireTrigger(Trigger.sell, ctx);
    expect(shop.pets[0].tempHealthBonus).toBe(2);
  });
});
