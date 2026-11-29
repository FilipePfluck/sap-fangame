import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { AbilityContext, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/pets/pet";
import { LocatedPet } from "@/lib/pets/locatedPet";

describe("Pig", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "level $level gives +$level gold",
    ({ level }) => {
      const board = new Board([pet({ type: "Pig", level })]);
      const pig = board.get(0) as PetInstance;
      const ctx: AbilityContext = {
        source: LocatedPet.fromIndex(board, 0),
        self: LocatedPet.fromIndex(board, 0),
        level: pig.getLevel(),
        team: board,
      };

      fireTrigger(Trigger.sell, ctx);
      expect(ctx.gold?.delta).toBe(level);
    }
  );
});
