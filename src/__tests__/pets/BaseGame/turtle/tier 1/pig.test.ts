import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Pig", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "level $level gives +$level gold",
    ({ level }) => {
      const board = new Board([pet({ type: "Pig", level })]);
      const eventHandler = new EventHandler(board, {});
      eventHandler.activateFor(Trigger.sell, [LocatedPet.fromIndex(board, 0)]);

      expect(eventHandler.getGold()).toBe(level);
    }
  );
});
