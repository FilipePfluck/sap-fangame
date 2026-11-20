import { describe, it, expect } from "vitest";
import { makeShop, pet, petInstance } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/game/pet";

describe("Duck", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "increments shop health for all current shop pets by $level at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Duck", level })]);
      const duck = board.getByIndex(0) as PetInstance;
      const shop = makeShop(["Sloth", "Ant", "Beaver", "Badger", "Bison"]);

      const ctx = {
        self: duck,
        team: board,
        level: duck.getLevel(),
        shop,
      }

      fireTrigger(Trigger.sell, ctx);

      for (const shopPet of shop.shopPets) expect(shopPet.tempHealthBonus).toBe(level);
    }
  );

  it("stacks tempHealthBonus additively", () => {
    const duck = petInstance({ type: "Duck" });
    const shop = makeShop(["Sloth", "Ant", "Beaver", "Badger", "Bison"]);
    const board = new Board([duck.getData()]);

    const ctx = {
      self: duck,
      team: board,
      level: duck.getLevel(),
      shop,
    };

    fireTrigger(Trigger.sell, ctx);
    expect(shop.shopPets[0].tempHealthBonus).toBe(1);

    fireTrigger(Trigger.sell, ctx);
    expect(shop.shopPets[0].tempHealthBonus).toBe(2);
  });
});
