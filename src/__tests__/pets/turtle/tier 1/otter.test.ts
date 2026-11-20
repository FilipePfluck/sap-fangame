import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/game/pet";

describe("Otter", () => {
  // TODO - Doesn't require ability to be random to pass
  it.each([
    { level: 1, expectedDiff: 1 },
    { level: 2, expectedDiff: 2 },
    { level: 3, expectedDiff: 3 },
  ])(
    "gives +1 health to $level random friend at level $level",
    ({ level, expectedDiff }) => {
      const board = new Board([
        pet({ type: "Otter", level }),
        pet(),
        pet(),
        pet(),
        pet(),
      ]);
      const otter = board.getByIndex(0) as PetInstance;

      const initialHP = board
        .getData()
        .map((pet) => pet!.health)
        .reduce((sum = 0, hp) => sum + hp);

      const ctx: AbilityContext = {
        source: otter,
        level: otter.getLevel(),
        team: board,
      };

      fireTrigger(Trigger.pet_buy, ctx);

      const finalHP = board
        .getData()
        .map((pet) => pet!.health)
        .reduce((sum = 0, hp) => sum + hp);

      expect(expectedDiff).toBe(finalHP - initialHP);
    }
  );

  it("no-op when no friends on board", () => {
    const board = new Board([pet({ type: "Otter" })]);
    const otter = board.getByIndex(0) as PetInstance;

    const ctx: AbilityContext = {
      source: otter,
      level: otter.getLevel(),
      team: board,
    }

    fireTrigger(Trigger.pet_buy, ctx);

    expect(board.getByIndex(0)?.getHealth()).toBe(1);
  });
});
