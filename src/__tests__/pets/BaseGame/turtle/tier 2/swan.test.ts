import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Swan", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "gives +$level gold at level $level",
    ({ level }) => {
      const board = new Board([pet({ type: "Swan", level })]);
      const ctx: Partial<AbilityContext> = { gold: { delta: 0 } };
      new EventHandler(board, ctx).activateFor(
        Trigger.start_of_turn,
        [LocatedPet.fromIndex(board, 0)]
      );

      expect(ctx.gold?.delta).toBe(level);
    }
  );

  it("adds to existing extra gold", () => {
    const board = new Board([pet({ type: "Swan", level: 2 })]);
    const ctx: Partial<AbilityContext> = { gold: { delta: 3 } };

    new EventHandler(board, ctx).activateFor(Trigger.start_of_turn, [
      LocatedPet.fromIndex(board, 0),
    ]);

    expect(ctx.gold?.delta).toBe(5);
  })
});
