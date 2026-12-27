import { describe, it, expect } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { Trigger } from "@/lib/types";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Chinchilla", () => {
  it.each([
    { level: 1, expected: { type: "Loyal Chinchilla", attack: 2, health: 2 } },
    { level: 2, expected: { type: "Loyal Chinchilla", attack: 4, health: 4 } },
    { level: 3, expected: { type: "Loyal Chinchilla", attack: 6, health: 6 } },
  ])(
    "summons a $expected.type at $expected.attack / $expected.health on sell",
    ({ level, expected }) => {
      const board = new Board([pet({ type: "Chinchilla", level }), pet()]);
      const self = LocatedPet.fromIndex(board, 0);

      const eventHandler = new EventHandler(board, {
        level: self.pet.getLevel(),
        team: board,
      });
      eventHandler.activateFor(Trigger.sell, [self]);

      expect(board.get(0)?.getData()).toMatchObject(expected);
    }
  );
});
