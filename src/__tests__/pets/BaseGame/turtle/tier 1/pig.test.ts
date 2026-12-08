import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Pig", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "level $level gives +$level gold",
    ({ level }) => {
      const board = new Board([pet({ type: "Pig", level })]);
      const ctx: Partial<AbilityContext> = { gold: { delta: 0 } };
      new EventHandler(board, ctx).activateFor(Trigger.sell, [LocatedPet.fromIndex(board, 0)]);

      expect(ctx.gold?.delta).toBe(level);
    }
  );
});
