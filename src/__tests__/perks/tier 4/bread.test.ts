import { describe, expect, it } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { Board } from "@/lib/game/board";
import { BreadPerk } from "@/lib/perks/tier 4/bread";
import { fireEndOfTurn } from "@/lib/game/shop-ability";

describe("Bread perk", () => {
  it("grants +7 temporary health at end-turn", () => {
    const board = new Board([pet({ perk: BreadPerk, health: 5 })]);
    const { board: result } = fireEndOfTurn(board, makeShop(), "WIN");

    expect(result.get(0)?.getHealth()).toEqual(12);
    expect(result.get(0)?.getTempStats()).toEqual([0, 7]);
  });

  it("temporary health does not exceed stat caps", () => {
    const board = new Board([pet({ perk: BreadPerk, health: 50 })]);
    const { board: result } = fireEndOfTurn(board, makeShop(), "WIN");

    expect(result.get(0)?.getHealth()).toEqual(50);
    expect(result.get(0)?.getTempStats()).toEqual([0, 0]);
  });
});
