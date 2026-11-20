import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { fireStartOfTurn, fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";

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
      const ctx: AbilityContext = {
        source: board.front()[0],
        sourceIndex: 0,
        team: board,
        level: board.front()[0].getLevel(),
      }

      fireTrigger(Trigger.start_of_turn, ctx);

      expect(board.getByIndex(1)?.getStats()).toMatchObject([ expected, expected ]);
      expect(board.getByIndex(2)?.getStats()).toMatchObject([ expected, expected ]);
    }
  );

  it("buffs at most two eligible friends", () => {
    const board = new Board([
      pet({ type: "Penguin" }),
      pet({ level: 2 }),
      pet({ level: 2 }),
      pet({ level: 2 }),
    ]);
    fireStartOfTurn(board, makeShop());

    const friends = board.allBehind(board.getByIndex(0)!.getId());
    expect(friends.reduce((sum, friend) => sum + friend.getAttack(), 0)).toBe(5);
    expect(friends.reduce((sum, friend) => sum + friend.getHealth(), 0)).toBe(5);
  });

  it("never buffs level 1 friends", () => {
    const board = new Board([pet({ type: "Penguin" }), pet({ level: 1 })]);
    fireStartOfTurn(board, makeShop());

    expect(board.getByIndex(1)?.getStats()).toMatchObject([ 1, 1 ]);
  });

  it("never buffs itself", () => {
    const board = new Board([pet({ type: "Penguin", level: 2 })]);
    fireStartOfTurn(board, makeShop());

    expect(board.getByIndex(0)?.getStats()).toMatchObject([ 1, 1 ]);
  });
});
