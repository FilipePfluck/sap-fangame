import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/event-handler";

describe("Beaver", () => {
  it.each([
    { level: 1, expectedAtkDifference: 2 },
    { level: 2, expectedAtkDifference: 4 },
    { level: 3, expectedAtkDifference: 6 },
  ])(
    "gives $level attack to 2 friends at level $level",
    ({ level, expectedAtkDifference }) => {
      const board = new Board([
        pet({ type: "Beaver", level }),
        pet(),
        pet(),
        pet(),
        pet(),
      ]);
      const self = LocatedPet.fromIndex(board, 0);
      const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };


      const initialAttack = board
        .getData()
        .map((pet) => pet!.attack)
        .reduce((sum = 0, atk) => sum + atk);

      new EventHandler(board, ctx).activateFor(Trigger.sell, [self]);

      const finalAttack = board
        .getData()
        .map((pet) => pet!.attack)
        .reduce((sum = 0, atk) => sum + atk);

      expect(finalAttack - initialAttack).toBe(expectedAtkDifference);
    }
  );

  it("buffs only available friend when only one exists", () => {
    const board = new Board([pet({ type: "Beaver" }), pet()]);
    const self = LocatedPet.fromIndex(board, 0);
    const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

    new EventHandler(board, ctx).activateFor(Trigger.sell, [self]);

    expect(board.get(1)?.getAttack()).toBe(2);
  });

  it("no-op when no friends on board", () => {
    const board = new Board([pet({ type: "Beaver" }), pet()]);
    const self = LocatedPet.fromIndex(board, 0);
    const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

    new EventHandler(board, ctx).activateFor(Trigger.sell, [self]);

    expect(board.get(0)?.getData()).toMatchObject({
      type: "Beaver",
      attack: 1,
    });
  });
});
