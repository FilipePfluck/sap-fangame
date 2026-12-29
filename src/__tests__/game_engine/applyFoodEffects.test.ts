import { describe, it, expect } from "vitest";
import { applyFoodEffect } from "@/lib/foods/food";
import { PET_REGISTRY } from "@/lib/pets";
import { Apple, Honey, Pill, Sushi } from "@/lib/foods";
import { Chocolate } from "@/lib/foods/BaseGame/turtle/tier 5/chocolate";
import { FoodType } from "@/lib/types";
import { MeatBone } from "@/lib/foods/BaseGame/turtle/tier 2/meat-bone";
import { MeatBonePerk } from "@/lib/perks/tier 2/meat-bone";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";
import { pet } from "../helpers";
import { Board } from "@/lib/board/board";


describe("applyFoodEffect", () => {
  it("applies the attack/health bonus to the targeted pet for standard foods", () => {
    const board = new Board([pet({ type: "Ant" }), pet({ type: "Fish" })]);
    applyFoodEffect(Apple, board, 1, PET_REGISTRY);

    expect(board.get(1)?.getData()).toMatchObject({ attack: 2, health: 2 });
    expect(board.get(0)?.getData()).toMatchObject({ attack: 1, health: 1 });
  });

  it("sets the perk for perk foods", () => {
    const board = new Board([pet({ type: "Ant" })]);
    applyFoodEffect(Honey, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getData().perk).toEqual(HoneyPerk);
    expect(board.get(0)?.getData().perk).not.toBe(HoneyPerk);
  });

  it("mutates the input board for standard foods", () => {
    const board = new Board([pet({ type: "Ant" })]);
    applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getData()).toMatchObject({ attack: 2, health: 2 });
  });

  it("Chocolate grants XP and matching attack/health", () => {
    const board = new Board([pet({ type: "Ant", attack: 2, health: 2 })]);
    applyFoodEffect(Chocolate, board, 0, PET_REGISTRY);

    expect(board.get(0)?.getData()).toMatchObject({
      attack: 3,
      health: 3,
      xp: 1,
    });
  });

  it("does not apply Chocolate to a pet at the XP cap", () => {
    const board = new Board([
      pet({ type: "Ant", attack: 2, health: 2, level: 3 }),
    ]);

    expect(() => applyFoodEffect(Chocolate, board, 0, PET_REGISTRY)).toThrow(
      "Pet has reached max experience"
    );
  });

  // TODO - Move Pill tests to dedicated file - there should be enough to justify
  it("uses the food's own applyEffect when present (Pill removes the pet)", () => {
    const board = new Board([pet(), pet()]);
    applyFoodEffect(Pill, board, 0, PET_REGISTRY);

    expect(board.get(0)).toBeNull();
    expect(board.get(1)).not.toBeNull();
  });

  it("Sushi buffs three random pets, wherever boardPosition points", () => {
    const board = new Board([pet(), pet(), pet(), pet()]);
    applyFoodEffect(Sushi, board, 4, PET_REGISTRY);

    const buffed = board
      .getLiving()
      .filter((p) => p.getAttack() == 2 && p.getHealth() == 2);
    expect(buffed).toHaveLength(3);
  });

  it("random-target foods buff every pet when fewer than asked for are on the board", () => {
    const board = new Board([pet(), pet()]);
    applyFoodEffect(Sushi, board, 0, PET_REGISTRY);

    expect(
      board.getLiving().filter((p) => p.getAttack() === 2 && p.getHealth() == 2)
    ).toHaveLength(2);
  });

  it("random-target foods also apply perks to each target", () => {
    const perkFood: FoodType = { ...MeatBone, targeting: { random: 2 } };
    const board = new Board([pet(), pet(), pet()]);
    applyFoodEffect(perkFood, board, 0, PET_REGISTRY);

    expect(
      board.getLiving().filter((p) => p.getPerk()?.name === MeatBonePerk.name)
    ).toHaveLength(2);
  });

  it("mutates the input board's pets for random-target foods", () => {
    const board = new Board([pet(), pet(), pet()]);
    applyFoodEffect(Sushi, board, 0, PET_REGISTRY);

    expect(
      board.getLiving().every((p) => p.getAttack() == 1 && p.getHealth() == 1)
    ).toBe(false);
  });

  describe("throws", () => {
    const board = new Board([pet()]);
    const empty = new Board([]);

    it("if a selected slot is not occupied for targeted foods", () => {
      expect(() => applyFoodEffect(Apple, board, 1, PET_REGISTRY)).toThrow(
        "Select a pet to feed"
      );
    });

    it("if a slot is not selected for targeted foods", () => {
      expect(() =>
        applyFoodEffect(Apple, board, undefined, PET_REGISTRY)
      ).toThrow("Select a pet to feed");
    });

    it("if no pets are present for random-target foods", () => {
      expect(() =>
        applyFoodEffect(Sushi, empty, undefined, PET_REGISTRY)
      ).toThrow("No pets to feed");
    });
  })
});
