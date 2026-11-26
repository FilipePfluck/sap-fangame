import { describe, expect, it } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { Board } from "@/lib/game/board";
import { BreadPerk } from "@/lib/perks/tier 4/bread";
import { fireEndOfTurn, fireStartOfTurn } from "@/lib/game/shop-ability";
import { GarlicPerk } from "@/lib/perks/tier 3/garlic";

describe("Bread perk", () => {
  it("grants +7 health at end-turn, recorded as temporary", () => {
    const board = new Board([pet({ perk: BreadPerk, health: 5 })]);
    const { board: result } = fireEndOfTurn(board, makeShop(), "WIN");

    expect(result.get(0)?.getHealth()).toEqual(12);
    expect(result.get(0)?.getTempStats()).toEqual([0, 7]);
  });

  it("removes the +7 at start-of-turn", () => {
    const board = new Board([
      pet({ type: "Sloth", perk: BreadPerk, health: 12, tempHealth: 7 }),
    ]);
    const { board: result } = fireStartOfTurn(board, makeShop());
    expect(result.get(0)?.getHealth()).toEqual(5);
    expect(result.get(0)?.getTempStats()).toEqual([0, 0]);
  });

  it("temporary health does not exceed stat caps", () => {
    const board = new Board([pet({ perk: BreadPerk, health: 50 })]);
    const { board: result } = fireEndOfTurn(board, makeShop(), "WIN");

    expect(result.get(0)?.getHealth()).toEqual(50);
    expect(result.get(0)?.getTempStats()).toEqual([0, 0]);
  });

  it("still removes the +7 at start-of-turn after the perk was replaced", () => {
    const board = new Board([
      pet({ health: 12, tempHealth: 7, perk: GarlicPerk }),
    ]);
    const { board: result } = fireStartOfTurn(board, makeShop());

    expect(result.get(0)?.getHealth()).toEqual(5);
  });
});
