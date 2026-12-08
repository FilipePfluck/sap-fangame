import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Horse", () => {
  it.each([
    { level: 1, result: { tempAttack: 1 } },
    { level: 2, result: { tempAttack: 2 } },
    { level: 3, result: { tempAttack: 3 } },
  ])(
    "gives summoned pets +$level attack at level $level",
    ({ level, result }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Cricket" }), pet({ type: "Horse", level })],
        [pet()]
      );

      expect(steps[1].attackerTeam[0]).toMatchObject(result);
    }
  );

  it("records Horse's shop buff as temporary attack", () => {
    const board = new Board([pet({ type: "Horse", level: 2 }), pet()]);
    new EventHandler(board, {}).activateFor(Trigger.summoned, [
      LocatedPet.fromIndex(board, 1),
    ]);

    expect(board.get(1)?.getAttack()).toBe(3);
    expect(board.get(1)?.getTempStats()).toEqual([2, 0]);
  });
});
