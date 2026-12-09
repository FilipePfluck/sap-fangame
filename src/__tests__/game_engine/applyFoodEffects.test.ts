import { describe, it, expect } from "vitest";
import { applyFoodEffect, feedError } from "@/lib/foods/food";
import { PET_REGISTRY } from "@/lib/pets";
import { Apple, Honey, Pill, Sushi } from "@/lib/foods";
import { Chocolate } from "@/lib/foods/BaseGame/turtle/tier 5/chocolate";
import { Cupcake } from "@/lib/foods/BaseGame/turtle/tier 2/cupcake";
import { FoodType, Trigger } from "@/lib/types";
import { MeatBone } from "@/lib/foods/BaseGame/turtle/tier 2/meat-bone";
import { MeatBonePerk } from "@/lib/perks/tier 2/meat-bone";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";
import { pet } from "../helpers";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";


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

  // TODO - Move to generic "temporary stats are removed"
  it("removes Cupcake's temporary stats at the start of next turn", () => {
    const board = new Board([pet({ type: "Ant", attack: 2, health: 2 })]);
    applyFoodEffect(Cupcake, board, 0, PET_REGISTRY);
    expect(board.get(0)?.getData()).toMatchObject({
      attack: 2,
      health: 2,
      tempAttack: 3,
      tempHealth: 3,
    });

    new EventHandler(board, {}).activateAllFor(Trigger.start_of_turn);

    expect(board.get(0)?.getStats()).toMatchObject([2, 2]);
    expect(board.get(0)?.getTempStats()).toMatchObject([0, 0]);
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
    const initialPet = board.get(0)?.clone();

    expect(feedError(Chocolate, board, 0)).toBe("Pet has reached max experience");

    applyFoodEffect(Chocolate, board, 0, PET_REGISTRY);
    expect(board.get(0)?.getData()).toEqual(initialPet?.getData());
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
});

describe("feedError", () => {
  const board = new Board([pet()]);
  const empty = new Board([]);

  it("requires an occupied chosen slot for chosen-target foods", () => {
    expect(feedError(Apple, board, 0)).toBeNull();
    expect(feedError(Apple, board, 1)).toBe("Select a pet to feed");
    expect(feedError(Apple, board, undefined)).toBe("Select a pet to feed");
  });

  it("only requires some pet on the board for random-target foods", () => {
    expect(feedError(Sushi, board, undefined)).toBeNull();
    expect(feedError(Sushi, empty, undefined)).toBe("No pets to feed");
  });
});
