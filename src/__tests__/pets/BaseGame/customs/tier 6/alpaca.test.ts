import { describe, it, expect } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { simulateBattle } from "@/lib/game/battle";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Alpaca", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "grants 3 experience to up to $expectedCount friends in battle",
    ({ level }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Cricket" }),
          pet({ type: "Cricket" }),
          pet({ type: "Cricket" }),
          pet({ type: "Alpaca", level }),
        ],
        [pet({ attack: 50, health: 50 })]
      );

      const expected = [3, level >= 2 ? 3 : 0, level >= 3 ? 3 : 0];
      expect(steps[1].attackerTeam[0].xp).toBe(expected[0]);
      expect(steps[3].attackerTeam[0].xp).toBe(expected[1]);
      expect(steps[5].attackerTeam[0].xp).toBe(expected[2]);
    }
  );

  it("gives 1 experience in shop", () => {
    const board = new Board([pet({ type: "Alpaca" }), pet()])
    board.get(1)?.logEvent(Trigger.summoned);
    new EventHandler(board, { shop: makeShop() }).fireAllStoredTriggers();

    expect(board.get(1)?.getXp()).toBe(1);
  });
});
