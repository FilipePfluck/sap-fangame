import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/board/board";
import { BreadPerk } from "@/lib/perks/tier 4/bread";
import { EventHandler } from "@/lib/game/eventHandler";
import { Trigger } from "@/lib/types";

describe("Bread perk", () => {
  it("grants +7 temporary health at end-turn", () => {
    const board = new Board([pet({ perk: BreadPerk, health: 5 })]);
    new EventHandler(board, {}).activateAllFor(Trigger.end_turn);

    expect(board.get(0)?.getHealth()).toEqual(12);
    expect(board.get(0)?.getTempStats()).toEqual([0, 7]);
  });

  it("temporary health does not exceed stat caps", () => {
    const board = new Board([pet({ perk: BreadPerk, health: 50 })]);
    new EventHandler(board, {}).activateAllFor(Trigger.end_turn);

    expect(board.get(0)?.getHealth()).toEqual(50);
    expect(board.get(0)?.getTempStats()).toEqual([0, 0]);
  });
});
