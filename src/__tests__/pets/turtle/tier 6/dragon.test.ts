import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { fireStartOfTurn, fireTrigger } from "@/lib/game/shop-ability";

describe("Dragon", () => {
  it.each([
    { level: 1, expected: 2 },
    { level: 2, expected: 3 },
    { level: 3, expected: 4 },
  ])("gives friends +$level/+$level at level $level", ({ level, expected }) => {
    const board = new Board([pet({ type: "Dragon", level }), pet()]);
    const ctx: AbilityContext = {
      team: board,
      self: board.get(0)!,
      selfIndex: 0,
      bought: {
        pet: board.get(1)!.getStatic(),
      },
      source: board.get(1)!,
      sourceIndex: 1,
      level: board.get(0)!.getLevel(),
    };
    fireTrigger(Trigger.pet_buy, ctx);

    expect(board.get(1)?.getStats()).toMatchObject([expected, expected]);
  });

  it("works at most four times per turn", () => {
    const board = new Board([pet({ type: "Dragon" }), pet()]);
    const ctx: AbilityContext = {
      team: board,
      self: board.get(0)!,
      selfIndex: 0,
      bought: {
        pet: board.get(1)!.getStatic(),
      },
      source: board.get(1)!,
      sourceIndex: 1,
      level: board.get(0)!.getLevel(),
    };
    for (let i = 0; i < 10; i++) fireTrigger(Trigger.pet_buy, ctx);

    expect(board.get(1)?.getStats()).toMatchObject([5, 5]);
  });

  it("no-ops for buying non-tier 1 pets", () => {
    const board = new Board([pet({ type: "Dragon" }), pet({ type: "Hedgehog" })]);
    const ctx: AbilityContext = {
      team: board,
      self: board.get(0)!,
      selfIndex: 0,
      bought: {
        pet: board.get(1)?.getStatic()
      },
      source: board.get(1)!,
      sourceIndex: 1,
      level: board.get(0)!.getLevel(),
    };

    fireTrigger(Trigger.pet_buy, ctx);
    expect(board.get(1)?.getStats()).toMatchObject([1, 1]);
  });

  it("resets the four-per-turn limit at start of turn", () => {
    const board = new Board([pet({ type: "Dragon" }), pet()]);
    const ctx: AbilityContext = {
      team: board,
      self: board.get(0)!,
      selfIndex: 0,
      bought: {
        pet: board.get(1)!.getStatic(),
      },
      source: board.get(1)!,
      sourceIndex: 1,
      level: board.get(0)!.getLevel(),
    };

    for (let i = 0; i < 10; i++) fireTrigger(Trigger.pet_buy, ctx);
    expect(board.get(1)?.getStats()).toMatchObject([5, 5]);

    fireStartOfTurn(board, makeShop());
    fireTrigger(Trigger.pet_buy, ctx);
    expect(board.get(1)?.getStats()).toMatchObject([6, 6]);
  });
});
