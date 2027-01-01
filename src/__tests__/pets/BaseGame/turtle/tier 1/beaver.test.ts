import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Beaver", () => {
  it.each([
    { level: 1, expectedTotal: 4 },
    { level: 2, expectedTotal: 6 },
    { level: 3, expectedTotal: 8 },
  ])(
    "gives $level attack to 2 friends at level $level",
    ({ level, expectedTotal }) => {
      const board = new Board([
        pet({ type: "Beaver", level }),
        pet(),
        pet(),
      ]);
      board.sell(0, { team: board });

      expect(
        board
          .getData()
          .map((pet) => pet?.attack ?? 0)
          .reduce((sum = 0, atk) => sum + atk)
      ).toEqual(expectedTotal);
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
