import { describe, expect, it } from "vitest";
import { makeShop, pet } from "@/__tests__/helpers";
import { Board } from "@/lib/game/board";
import { fireStartOfTurn, fireTrigger } from "@/lib/game/shop-ability";
import { simulateBattle } from "@/lib/game/battle";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { Team, Trigger } from "@/lib/types";

describe("Ability order", () => {
  it("fires shop abilities from highest to lowest", () => {
    const board = new Board([
      pet({ type: "Worm" }),
      pet({ type: "Squirrel", attack: 2 }),
    ]);

    const { shop } = fireStartOfTurn(board, makeShop());
    expect(shop.foods[0].discount).toBe(1);
  });

  it("fires in battle abilities from highest to lowest, not board position", () => {
    const frontDodo = pet({ type: "Dodo", attack: 1, level: 2 });
    const middleDodo = pet({ type: "Dodo", attack: 12, level: 2 });
    const backDodo = pet({ type: "Dodo", attack: 8, level: 2 });
    const { steps } = simulateBattle(
      [pet({ type: "Sloth", attack: 0 }), frontDodo, middleDodo, backDodo],
      [pet({ type: "Sloth", attack: 0 })]
    );

    // Activation order should be INDEPENDENT of board order
    // Expected order:  middleDodo > backDodo > frontDodo
    // Order can be confirmed by Dodo attack scaling to give more or less based on activation order

    console.log(new Board(steps[1].attackerTeam).toString());
    expect(steps[1].attackerTeam[0]).toMatchObject({ attack: 13 });
    expect(steps[1].attackerTeam[1]).toMatchObject({ attack: 13 });
    expect(steps[1].attackerTeam[2]).toMatchObject({ attack: 20 });
    expect(steps[1].attackerTeam[3]).toMatchObject({ attack: 8 });
  });

  it("ability order dynamically updates based on attack", () => {
    const frontDodo = pet({ type: "Dodo", attack: 8, level: 2 });
    const middleDodo = pet({ type: "Dodo", attack: 4, level: 2 });
    const backDodo = pet({ type: "Dodo", attack: 12, level: 2 });

    const { steps } = simulateBattle(
      [pet({ type: "Sloth", attack: 0 }), frontDodo, middleDodo, backDodo],
      [pet({ type: "Sloth", attack: 0 })]
    );

    // Initial expected trigger order:
    // -> backDodo (12 attack)
    // -> frontDodo (8 attack)
    // -> middleDodo (4 attack)

    // However, it should be updated after the backDodo fires to:
    // Updated expected trigger order:
    // -> middleDodo (16 attack)
    // -> frontDodo (8 attack)

    expect(steps[1].attackerTeam[0]).toMatchObject({ attack: 24 });
    expect(steps[1].attackerTeam[1]).toMatchObject({ attack: 24 });
    expect(steps[1].attackerTeam[2]).toMatchObject({ attack: 16 });
    expect(steps[1].attackerTeam[3]).toMatchObject({ attack: 12 });
  });

  it.todo("randomly selects between pets of the same trigger and attack", () => {})
});

describe("Event logging", () => {
  it("records Hurt from ability damage", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Mosquito", level: 2 })],
      [pet({ type: "Camel" }), pet({ health: 2 })]
    );

    expect(steps[1].defenderTeam[0]).toMatchObject({
      attack: 2,
      health: 2,
    });
  });

  it("records Knockout from ability damage", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Rhino" })],
      [pet(), pet(), pet(), pet(), pet({ type: "Sloth", health: 50 })]
    );

    expect(steps[1].attackerTeam).toHaveLength(0);
    expect(steps[1].defenderTeam[0].health).toBe(42);
  });

  it("records Faint and processes it during Start of Battle", () => {
    const { result } = simulateBattle(
      [pet({ health: 4 }), pet({ type: "Badger", attack: 6 })],
      [pet({ type: "Dolphin" })]
    );

    expect(result).toBe("DRAW");
  });
});

describe("Pending faints", () => {
  it("fires Start of Battle even if its pet faints", () => {
    const { result } = simulateBattle(
      [pet({ type: "Dolphin", attack: 2 })],
      [pet({ type: "Mosquito" })]
    );

    expect(result).toBe("DRAW");
  });

  it("fires after attack for other pets when attacking friend faints", () => {
    const { steps } = simulateBattle(
      [pet(), pet({ type: "Kangaroo", attack: 1, health: 1 })],
      [pet()]
    );

    expect(steps[1].attackerTeam[0]).toMatchObject({
      type: "Kangaroo",
      attack: 2,
      health: 2,
    });
  });

  it("fires Knockout when its pet faints in the same hit", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Rhino" })],
      [pet(), pet({ type: "Sloth", health: 50 })]
    );

    expect(steps[1].attackerTeam).toHaveLength(0);
    expect(steps[1].defenderTeam[0].health).toBe(42);
  });

  it("summoned abilities do not activate after fainting", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Cricket" }),
        pet({ type: "Dog", health: 4 }),
      ],
      [pet({ type: "Rhino" })],
    );

    expect(steps[1].attackerTeam.map((pet) => pet.type)).not.toContain("Dog");
  });
});

describe("Ability", () => {
  describe("granted experience", () => {
    const board = new Board([
      pet({ type: "Alpaca" }),
      pet({ type: "Sloth", level: 3 }),
    ]);

    fireTrigger(Trigger.summoned, {
      source: new LocatedPet(board.get(1)!, Team.PLAYER, 1),
      self: new LocatedPet(board.get(0)!, Team.PLAYER, 0),
      level: board.get(1)!.getLevel(),
      team: board,
    });

    it("does not exceed the XP cap", () =>
      expect(board.get(1)?.getXp()).toBe(5));

    it("grants stats even at the XP cap", () =>
      expect(board.get(1)?.getStats()).toEqual([4, 4]));
  });

  it("granted perks skips pets with the same perk", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Turtle" }), pet({ perk: MelonPerk }), pet()],
      [pet()]
    );

    expect(steps[1].attackerTeam[0].perk?.name).toBe("Melon");
    expect(steps[1].attackerTeam[1].perk?.name).toBe("Melon");
  });

  describe("does not target fainting pets", () => {
    it("at start of battle", () => {
      const { result } = simulateBattle(
        [pet({ type: "Mosquito" })],
        [
          pet({ health: 0 }),
          pet({ health: 2 }),
          pet({ health: 0 }),
          pet({ health: 0 }),
        ]
      );

      expect(result).toBe("DRAW");
    });

    it("after attack", () => {
      const { result } = simulateBattle(
        [pet({ type: "Elephant" }), pet({ health: 0 }), pet()],
        [pet()]
      );

      expect(result).toBe("DRAW");
    });
  });
});
