import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/game/pet";

describe("Fish", () => {
  it.each([
    { level: 1, expected: [2, 2] },
    { level: 2, expected: [3, 3] },
  ])(
    "gives two random friends +$level/+$level on level-up from level $level",
    ({ level, expected }) => {
      const board = new Board([pet({ type: "Fish", level }), pet(), pet()]);
      const fish = board.getByIndex(0) as PetInstance;
      const ctx: AbilityContext = {
        source: fish,
        level: fish.getLevel(),
        team: board,
      }

      fireTrigger(Trigger.level_up, ctx)

      expect(board.getByIndex(1)?.getStats()).toEqual(expected);
      expect(board.getByIndex(2)?.getStats()).toEqual(expected);
    }
  );

  it("no-op when no friends on board", () => {
    const board = new Board([pet({ type: "Fish" })]);
    const fish = board.getByIndex(0) as PetInstance;
    const initialFish = fish.clone();
    const ctx: AbilityContext = {
      source: fish,
      level: fish.getLevel(),
      team: board,
    };

    fireTrigger(Trigger.level_up, ctx);
    expect(board.getByIndex(0)?.getData()).toEqual(initialFish.getData());
  });
});
