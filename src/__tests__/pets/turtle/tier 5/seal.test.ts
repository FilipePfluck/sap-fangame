import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { pet } from "@/__tests__/helpers";
import { applyFoodEffect } from "@/lib/game/food";
import { Apple } from "@/lib/foods";
import { Board } from "@/lib/game/board";

describe("Seal", () => {
  it("buffs friends when Seal eats food", () => {
    const board = new Board([pet({ type: "Seal" }), pet(), pet()]);
    const result = applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(result.getByIndex(1)?.getAttack()).toBe(2);
    expect(result.getByIndex(2)?.getAttack()).toBe(2);
  });

  it("does not buff friends when a friend eats food", () => {
    const board = new Board([pet({ type: "Seal" }), pet(), pet()]);
    const result = applyFoodEffect(Apple, board, 1, PET_REGISTRY);

    expect(result.getByIndex(2)?.getAttack()).toBe(1);
  });
});
