import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/event-handler";

describe("Dragon", () => {
  it.each([
    { level: 1, expected: 2 },
    { level: 2, expected: 3 },
    { level: 3, expected: 4 },
  ])("gives friends +$level/+$level at level $level", ({ level, expected }) => {
    const board = new Board([pet({ type: "Dragon", level }), pet()]);
    const bought = LocatedPet.fromIndex(board, 1);
    const events = new EventHandler(board, {
      bought: { pet: bought.pet.getStatic() },
    });
    events.activateFor(Trigger.pet_buy, [bought]);

    expect(board.get(1)?.getStats()).toMatchObject([expected, expected]);
  });

  it("works at most four times per turn", () => {
    const board = new Board([pet({ type: "Dragon" }), pet()]);
    const bought = LocatedPet.fromIndex(board, 1);
    const events = new EventHandler(board, {
      bought: { pet: bought.pet.getStatic() },
    });

    for (let i = 0; i < 10; i++) events.activateFor(Trigger.pet_buy, [bought]);

    expect(board.get(1)?.getStats()).toMatchObject([5, 5]);
  });

  it("no-ops for buying non-tier 1 pets", () => {
    const board = new Board([
      pet({ type: "Dragon" }),
      pet({ type: "Hedgehog" }),
    ]);
    const bought = LocatedPet.fromIndex(board, 1);
    const events = new EventHandler(board, {
      bought: { pet: bought.pet.getStatic() },
    });
    events.activateFor(Trigger.pet_buy, [bought]);

    expect(board.get(1)?.getStats()).toMatchObject([1, 1]);
  });

  it("resets the four-per-turn limit at start of turn", () => {
    const board = new Board([pet({ type: "Dragon" }), pet()]);
    const bought = LocatedPet.fromIndex(board, 1);

    const events = new EventHandler(board, {
      bought: { pet: bought.pet.getStatic() },
    });
    for (let i = 0; i < 10; i++) events.activateFor(Trigger.pet_buy, [bought]);
    expect(board.get(1)?.getStats()).toMatchObject([5, 5]);

    events.activateAllFor(Trigger.start_of_turn);
    events.activateFor(Trigger.pet_buy, [bought]);
    expect(board.get(1)?.getStats()).toMatchObject([6, 6]);
  });
});
