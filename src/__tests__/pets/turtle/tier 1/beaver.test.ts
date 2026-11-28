import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Team, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/pets/pet";
import { LocatedPet } from "@/lib/pets/locatedPet";

describe("Beaver", () => {
  it.each([
    { level: 1, expectedAtkDifference: 2 },
    { level: 2, expectedAtkDifference: 4 },
    { level: 3, expectedAtkDifference: 6 },
  ])(
    "gives $level attack to 2 friends at level $level",
    ({ level, expectedAtkDifference }) => {
      const board = new Board([
        pet({ type: "Beaver", level }),
        pet(),
        pet(),
        pet(),
        pet(),
      ]);
      const beaver = board.get(0) as PetInstance;
      const ctx: AbilityContext = {
        level: beaver.getLevel(),
        self: new LocatedPet(beaver, Team.PLAYER, 0),
        source: new LocatedPet(beaver, Team.PLAYER, 0),
        team: board,
      };

      const initialAttack = board
        .getData()
        .map((pet) => pet!.attack)
        .reduce((sum = 0, atk) => sum + atk);

      fireTrigger(Trigger.sell, ctx);

      const finalAttack = board
        .getData()
        .map((pet) => pet!.attack)
        .reduce((sum = 0, atk) => sum + atk);

      expect(finalAttack - initialAttack).toBe(expectedAtkDifference);
    }
  );

  it("buffs only available friend when only one exists", () => {
    const board = new Board([pet({ type: "Beaver" }), pet()]);
    const beaver = board.get(0) as PetInstance;
    const ctx: AbilityContext = {
      level: beaver.getLevel(),
      self: new LocatedPet(beaver, Team.PLAYER, 0),
      source: new LocatedPet(beaver, Team.PLAYER, 0),
      team: board,
    };
    fireTrigger(Trigger.sell, ctx);

    expect(board.get(1)?.getAttack()).toBe(2);
  });

  it("no-op when no friends on board", () => {
    const board = new Board([pet({ type: "Beaver" })]);
    const beaver = board.get(0) as PetInstance;
    const initialBeaver = beaver.clone();
    const ctx: AbilityContext = {
      level: beaver.getLevel(),
      self: new LocatedPet(beaver, Team.PLAYER, 0),
      source: new LocatedPet(beaver, Team.PLAYER, 0),
      team: board,
    };
    fireTrigger(Trigger.sell, ctx);

    expect(board.get(0)?.getData()).toMatchObject(initialBeaver.getData());
  });
});
