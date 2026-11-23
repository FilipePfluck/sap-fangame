import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { petToString } from "@/lib/utils/flavor-text";
import { Board } from "@/lib/game/board";
import { fireTrigger } from "@/lib/game/shop-ability";
import { Trigger } from "@/lib/types";
import { PetInstance } from "@/lib/game/pet";

describe("Dog", () => {
  it("gains temporary stats", () => {
    const board = new Board([pet({ type: "Dog" }), pet()]);

    expect(board.get(0)?.getTempStats()).toEqual([0, 0]);
    fireTrigger(Trigger.summoned, {
      team: board,
      source: board.get(1) as PetInstance,
      self: board.get(0) as PetInstance,
    })

    expect(board.get(0)?.getTempStats()).toEqual([2, 1]);
  });

  it.each([
    { level: 1, ability: "+2/+1", result: "Dog (3/2)" },
    { level: 2, ability: "+4/+2", result: "Dog (5/3)" },
    { level: 3, ability: "+6/+3", result: "Dog (7/4)" },
  ])(
    "gains $ability when a friend is summoned at level $level",
    ({ level, result }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Cricket" }),
          pet({ type: "Dog", level }),
        ],
        [pet()],
      );

      expect(petToString(steps[1].attackerTeam[1])).toBe(result);
    }
  );
});
