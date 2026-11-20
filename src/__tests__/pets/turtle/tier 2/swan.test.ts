import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { fireTrigger } from "@/lib/game/shop-ability";
import { PetInstance } from "@/lib/game/pet";
import { Board } from "@/lib/game/board";

describe("Swan", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "gives +$level gold at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Swan", level })]);
      const swan = board.getByIndex(0) as PetInstance;
      const ctx: AbilityContext = {
        source: swan,
        level: swan.getLevel(),
        team: board,
      }

      fireTrigger(Trigger.start_of_turn, ctx);

      expect(ctx.gold?.delta).toBe(level);
    }
  );

  it("adds to existing extra gold", () => {
    const board = new Board([pet({ type: "Swan", level: 2 })]);
    const swan = board.getByIndex(0) as PetInstance;
    const ctx: AbilityContext = {
      source: swan,
      level: swan.getLevel(),
      team: board,
      gold: { delta: 3 },
    };

    fireTrigger(Trigger.start_of_turn, ctx);

    expect(ctx.gold?.delta).toBe(5);
  })
});
