import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { pet } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { simulateBattle } from "@/lib/game/battle";
import { applyFoodEffect } from "@/lib/foods/food";
import { Apple, Cupcake } from "@/lib/foods";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Rabbit", () => {
  it.each([{ level: 1 }, { level: 2 }, { level: 3 }])(
    "gives +$level health at level $level when a friend eats",
    ({ level }) => {
      const board = new Board([
        pet({ type: "Rabbit", level }),
        pet({ type: "Ant" }),
      ]);
      applyFoodEffect(Apple, board, 1, PET_REGISTRY);

      expect(board.get(1)?.getHealth()).toBe(2 + level);
    }
  );
  
  
  it("gives the fed friend health, including when Rabbit eats", () => {
    const board = new Board([pet({ type: "Rabbit" }), pet({ type: "Ant" })]);
    applyFoodEffect(Apple, board, 1, PET_REGISTRY);
    applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.get(1)?.getHealth()).toBe(3);
    expect(board.get(0)?.getHealth()).toBe(3);
  });

  it("triggers at most three times per turn and resets at turn start", () => {
    let board = new Board([pet({ type: "Rabbit" }), pet({ type: "Ant" })]);
    for (let i = 0; i < 4; i++) {
      board = applyFoodEffect(Apple, board, 1, PET_REGISTRY);
    }

    expect(board.get(1)?.getHealth()).toBe(8);

    new EventHandler(board, {}).activateAllFor(Trigger.start_of_turn);
    applyFoodEffect(Apple, board, 1, PET_REGISTRY);

    expect(board.get(1)?.getHealth()).toBe(10);
  });

  it("keeps its permanent health bonus when Cupcake expires", () => {
    const board = new Board([pet({ type: "Rabbit" }), pet({ type: "Ant" })]);
    applyFoodEffect(Cupcake, board, 1, PET_REGISTRY);
    new EventHandler(board, {}).activateAllFor(Trigger.start_of_turn);

    expect(board.get(1)?.getStats()).toMatchObject([1, 2]);
  });

  it("does not trigger when skipsFriendAteFood = true", () => {
    const board = new Board([pet({ type: "Rabbit" }), pet()]);
    const result = applyFoodEffect(
      { ...Apple, skipsFriendAteFood: true },
      board,
      1,
      PET_REGISTRY
    );

    expect(result.get(0)?.getAbilityActivation(Trigger.ate_food)).toBe(0);
    expect(result.get(1)?.getHealth()).toBe(2);
  });

  describe("in battle", () => {
    it("triggers when a battle ability gives a friend a perk", () => {
      const { steps } = simulateBattle(
        [pet({ type: "Turtle" }), pet({ type: "Rabbit" })],
        [pet()]
      );

      expect(steps[1].attackerTeam[0].health).toBe(2);
      expect(steps[1].attackerTeam[0].perk).toEqual(MelonPerk);
    });

    it("triggers while pending faint", () => {
      const { steps } = simulateBattle(
        [pet({ type: "Rabbit" }), pet({ type: "Ox" })],
        [pet()]
      );

      expect(steps[1].attackerTeam[0]).toMatchObject({ type: "Ox", perk: MelonPerk, health: 2 });
    })
  })
});
