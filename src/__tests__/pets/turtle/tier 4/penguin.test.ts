import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/game/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { AbilityContext, Trigger } from "@/lib/types";
import { EventHandler } from "@/lib/game/event-handler";

describe("Penguin", () => {
  it.each([
    { level: 1, expected: 2 },
    { level: 2, expected: 3 },
    { level: 3, expected: 4 },
  ])(
    "buffs two level 2+ friends by +$level/+$level at level $level",
    ({ level, expected }) => {
      const board = new Board([
        pet({ type: "Penguin", level }),
        pet({ level: 2 }),
        pet({ level: 3 }),
      ]);
      const self = LocatedPet.fromIndex(board, 0);
      const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

      new EventHandler(board, ctx).activateFor(Trigger.start_of_turn, [self]);

      expect(board.get(1)?.getStats()).toMatchObject([ expected, expected ]);
      expect(board.get(2)?.getStats()).toMatchObject([ expected, expected ]);
    }
  );

  it("buffs at most two eligible friends", () => {
    const board = new Board([
      pet({ type: "Penguin" }),
      pet({ level: 2 }),
      pet({ level: 2 }),
      pet({ level: 2 }),
    ]);
    const self = LocatedPet.fromIndex(board, 0);
    const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

    new EventHandler(board, ctx).activateFor(Trigger.start_of_turn, [self]);

    const friends = board.allBehind(0);
    expect(friends.reduce((sum, friend) => sum + friend.getAttack(), 0)).toBe(5);
    expect(friends.reduce((sum, friend) => sum + friend.getHealth(), 0)).toBe(5);
  });

  it("never buffs level 1 friends", () => {
    const board = new Board([pet({ type: "Penguin" }), pet({ level: 1 })]);
    const self = LocatedPet.fromIndex(board, 0);
    const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

    new EventHandler(board, ctx).activateFor(Trigger.start_of_turn, [self]);

    expect(board.get(1)?.getStats()).toMatchObject([ 1, 1 ]);
  });

  it("never buffs itself", () => {
    const board = new Board([pet({ type: "Penguin", level: 2 })]);
    const self = LocatedPet.fromIndex(board, 0);
    const ctx: Partial<AbilityContext> = { level: self.pet.getLevel() };

    new EventHandler(board, ctx).activateFor(Trigger.start_of_turn, [self]);

    expect(board.get(0)?.getStats()).toMatchObject([ 1, 1 ]);
  });
});
