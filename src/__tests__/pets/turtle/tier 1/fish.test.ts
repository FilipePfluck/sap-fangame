import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Team, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/pets/pet";
import { LocatedPet } from "@/lib/pets/locatedPet";

describe("Fish", () => {
  it.each([
    { level: 1, expected: [2, 2] },
    { level: 2, expected: [3, 3] },
  ])(
    "gives two random friends +$level/+$level on level-up from level $level",
    ({ level, expected }) => {
      const board = new Board([pet({ type: "Fish", level }), pet(), pet()]);
      const fish = board.get(0) as PetInstance;
      const ctx: AbilityContext = {
        source: new LocatedPet(fish, Team.PLAYER, 0),
        self: new LocatedPet(fish, Team.PLAYER, 0),
        level: fish.getLevel(),
        team: board,
      };

      fireTrigger(Trigger.level_up, ctx)

      expect(board.get(1)?.getStats()).toEqual(expected);
      expect(board.get(2)?.getStats()).toEqual(expected);
    }
  );

  it("no-op when no friends on board", () => {
    const board = new Board([pet({ type: "Fish" })]);
    const fish = board.get(0) as PetInstance;
    const initialFish = fish.clone();
    const ctx: AbilityContext = {
      source: new LocatedPet(fish, Team.PLAYER, 0),
      self: new LocatedPet(fish, Team.PLAYER, 0),
      level: fish.getLevel(),
      team: board,
    };

    fireTrigger(Trigger.level_up, ctx);
    expect(board.get(0)?.getData()).toEqual(initialFish.getData());
  });
});
