import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/game/pet";

describe("Beaver", () => {
  // TODO - Doesn't require ability to be random to pass
  it.each([
    { level: 1, expectedAtkDifference: 2 },
    { level: 2, expectedAtkDifference: 4 },
    { level: 3, expectedAtkDifference: 6 },
  ])(
    "gives $level attack to 2 random friends at level $level",
    ({ level, expectedAtkDifference }) => {
      const board = new Board([
        pet({ type: "Beaver", level }),
        pet(),
        pet(),
        pet(),
        pet(),
      ]);
      const beaver = board.getByIndex(0) as PetInstance;
      const ctx: Partial<AbilityContext> = {
        source: beaver,
        team: board,
      };

      const initialAttack = board.getData()
        .map((pet) => pet!.attack)
        .reduce((sum = 0, atk) => sum + atk);

      fireTrigger(Trigger.sell, ctx);

      const finalAttack = board.getData()
        .map((pet) => pet!.attack)
        .reduce((sum = 0, atk) => sum + atk);

      expect(finalAttack - initialAttack).toBe(expectedAtkDifference);
    }
  );

  it("buffs only available friend when only one exists", () => {
    const board = new Board([pet({ type: "Beaver" }), pet()]);
    const beaver = board.getByIndex(0) as PetInstance;
    const ctx: Partial<AbilityContext> = {
      source: beaver,
      team: board,
    };
    fireTrigger(Trigger.sell, ctx);

    expect(board.getByIndex(1)?.getAttack()).toBe(2);
  });

  it("no-op when no friends on board", () => {
    const board = new Board([pet({ type: "Beaver" })]);
    const beaver = board.getByIndex(0) as PetInstance;
    const initialBeaver = beaver.clone();
    const ctx: Partial<AbilityContext> = {
      source: beaver,
      team: board,
    };
    fireTrigger(Trigger.sell, ctx);

    expect(board.getByIndex(0)?.getData()).toMatchObject(
      initialBeaver.getData()
    );
  });
});
