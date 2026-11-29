import { describe, expect, it } from "vitest";
import {
  fireEndOfTurn,
  fireShopFaint,
  fireStartOfTurn,
  fireTrigger,
} from "@/lib/game/shop-ability";
import { PET_REGISTRY } from "@/lib/pets";
import {
  PetData,
  ShopState,
  Trigger,
} from "@/lib/types";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";
import { makeShop, pet } from "./helpers";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/pets/pet";

describe("Shop capacity", () => {
  const petsNamed = (names: string[]) =>
    names.map((type) => ({ type, frozen: false }));

  it("stocking food deletes pets from the rightmost pet, keeping existing foods", () => {
    // 8 pets + 1 food = 9. Level-3 Pigeon stocks 3 Bread Crumbs: the first
    // fits, the next two each delete the rightmost pet.
    const board = new Board([pet({ type: "Pigeon", level: 3 })]);
    const pigeon = board.get(0) as PetInstance;
    const shop: ShopState = {
      pets: petsNamed(["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"]),
      foods: [{ type: "Garlic", frozen: false }],
    };

    fireTrigger(Trigger.sell, {
      source: pigeon,
      team: board,
      level: pigeon.getLevel(),
      shop,
    });

    expect(shop.pets.map((p) => p.type)).toEqual([
      "P1",
      "P2",
      "P3",
      "P4",
      "P5",
      "P6",
    ]);
    expect(shop.foods.map((f) => f.type)).toEqual([
      "Garlic",
      "Bread Crumbs",
      "Bread Crumbs",
      "Bread Crumbs",
    ]);
  });

  it("deletes the rightmost pet to stock food into a completely full shop", () => {
    const board = new Board([(pet({ type: "Pigeon" }))]);
    const pigeon = board.get(0) as PetInstance;
    const shop: ShopState = {
      pets: petsNamed([
        "P1",
        "P2",
        "P3",
        "P4",
        "P5",
        "P6",
        "P7",
        "P8",
        "P9",
        "P10",
      ]),
      foods: [],
    };
    const ctx = {
      self: pigeon,
      level: pigeon.getLevel(),
      team: board,
      shop,
    }

    fireTrigger(Trigger.sell, ctx);
    expect(shop.pets.map((p) => p.type)).not.toContain("P10");
    expect(shop.pets).toHaveLength(9);
    expect(shop.foods).toHaveLength(1);
  });

  it("frozen pets are never deleted and win over new food", () => {
    const board = new Board([pet({ type: "Pigeon" })]);
    const pigeon = board.get(0) as PetInstance;
    const shop: ShopState = {
      pets: Array(10)
        .fill(null)
        .map(() => ({ type: "Sloth", frozen: true })),
      foods: [],
    };

    fireTrigger(Trigger.sell, {
      source: pigeon,
      team: board,
      level: pigeon.getLevel(),
      shop,
    });

    expect(shop.pets).toHaveLength(10);
    expect(shop.foods).toHaveLength(0);
  });

  it("skips frozen pets and deletes the rightmost unfrozen one", () => {
    const board = new Board([pet({ type: "Pigeon" })]);
    const pigeon = board.get(0) as PetInstance;
    const shop: ShopState = {
      pets: [
        { type: "Ant", frozen: false },
        { type: "Duck", frozen: false },
        ...Array(8)
          .fill(null)
          .map(() => ({ type: "Sloth", frozen: true })),
      ],
      foods: [],
    };

    fireTrigger(Trigger.sell, {
      source: pigeon,
      team: board,
      level: pigeon.getLevel(),
      shop,
    });
    expect(shop.pets.map((p) => p.type)).not.toContain("Duck");
    expect(shop.pets.map((p) => p.type)).toContain("Ant");
    expect(shop.foods).toHaveLength(1);
  });

  it("frozen pets block stocking even when unfrozen foods exist", () => {
    const board = new Board([pet({ type: "Pigeon" })]);
    const pigeon = board.get(0) as PetInstance;
    const shop: ShopState = {
      pets: Array(8)
        .fill(null)
        .map(() => ({ type: "Sloth", frozen: true })),
      foods: [
        { type: "Apple", frozen: false },
        { type: "Honey", frozen: false },
      ],
    };

    fireTrigger(Trigger.sell, {
      source: pigeon,
      level: pigeon.getLevel(),
      team: board,
      shop,
    });
    // falls back to the oldest food so the new one still fits
    expect(shop.foods.map((f) => f.type)).toEqual([
      "Honey",
      "Bread Crumbs",
    ]);
    expect(shop.pets).toHaveLength(8);
  });
});

describe("Pending faints", () => {
  it.skip("fires a shop ability after its pet faints", () => {
    const fired: number[] = [];
    const board = new Board([pet()]);

    fireEndOfTurn(
      board,
      makeShop(),
      "WIN",
    );

    expect(fired).toEqual([0]);
  });
});


describe("fireShopFaint", () => {
  it("fires the target's faint ability, landing any summon in the same slot", () => {
    const cricket = pet({ type:  "Cricket" });
    const board = new Board([cricket]);
    const result = fireShopFaint(board, 0, PET_REGISTRY);
    expect(result[0]?.type).toBe("Zombie Cricket");
  });

  it("flings later summons when the Pill opens only one slot", () => {
    const cricket = pet({ type:  "Cricket", perk: HoneyPerk });
    const board = new Board([cricket]);
    const result = fireShopFaint(board, 0, PET_REGISTRY);

    expect(result[0]?.type).toBe("Zombie Cricket");
    expect(result.some((pet) => pet?.type === "Bee")).toBe(false);
  });

  it("flings the second Ram when Sheep faints in a full shop board", () => {
    const board = new Board([
      pet({ type:  "Sheep" }),
      pet(),
      pet(),
      pet(),
      pet(),
    ]);
    const result = fireShopFaint(board, 0, PET_REGISTRY);

    expect(result.filter((pet) => pet?.type === "Ram")).toHaveLength(1);
  });

  it("fires Friend ahead faints for the pet behind", () => {
    const board = new Board([pet(), pet({ type:  "Ox" })]);
    const result = fireShopFaint(board, 0, PET_REGISTRY);

    expect(result[1]).toMatchObject({ attack: 2, health: 1 });
    expect(result[1]?.perk?.name).toBe("Melon");
  });

  it("fires Friend ahead faints once per turn", () => {
    const board = new Board([
      pet(),
      pet(),
      pet({ type:  "Ox" }),
    ]);
    const afterFirst = fireShopFaint(board, 1, PET_REGISTRY);
    const afterSecond = fireShopFaint(afterFirst, 0, PET_REGISTRY);

    expect(afterSecond[2]).toMatchObject({ attack: 2, health: 1 });
  });

  it("refreshes Friend ahead faints at start of turn", () => {
    const board = new Board([
      pet(),
      pet({ type:  "Ox", abilityActivationsThisTurn: { [Trigger.friend_ahead_faints]: 1 } }),
    ]);
    const nextTurn = fireStartOfTurn(
      board,
      makeShop(),
    ).board;
    const result = fireShopFaint(nextTurn.getData(), 0, PET_REGISTRY);

    expect(result[1]).toMatchObject({ attack: 2, health: 1 });
  });

  it("summons a Bee when a Honey pet is pilled", () => {
    const honeySloth = pet({ perk: HoneyPerk });
    const result = fireShopFaint(new Board([honeySloth]), 0, PET_REGISTRY);

    expect(result[0]?.type).toBe("Bee");
  });

  it("just removes a pet with no faint ability", () => {
    const sloth = pet();
    const board = new Board([sloth]);
    const result = fireShopFaint(board, 0, PET_REGISTRY);
    expect(result[0]).toBeNull();
  });

  it("splashes compacted neighbors for a pet like Badger", () => {
    const sloth1 = pet();
    const badger = pet({ type: "Badger", attack: 6 })
    const sloth2 = pet();
    const board = new Board([sloth1, badger, sloth2]);
    const result = fireShopFaint(board, 1, PET_REGISTRY);
    // Badger's faint deals 50% of its attack (3) to both compacted neighbors.
    expect((result[0] as PetData).health).toBe(-2); // 1 - 3
    expect((result[2] as PetData).health).toBe(-2);
    expect(result[1]).toBeNull();
  });
});

describe("fireShopFriendSummoned", () => {
  it.each([
    { level: 1, expectedCount: 1 },
    { level: 2, expectedCount: 2 },
    { level: 3, expectedCount: 3 },
  ])(
    "grants +1 experience up to $expectedCount times at level $level",
    ({ level, expectedCount }) => {
      const alpaca = pet({ type:  "Alpaca", level });
      let board = new Board([
        alpaca,
        pet(),
        pet(),
        pet(),
      ]);

      for (let summonedIndex = 1; summonedIndex <= 3; summonedIndex++) {
        board = fireShopFriendSummoned(board, summonedIndex, PET_REGISTRY);
      }

      const summoned = board
        .slice(1)
        .filter((friend): friend is PetData => friend !== null);
      expect(summoned.filter((friend) => friend.xp === 1)).toHaveLength(
        expectedCount
      );
      expect(summoned.filter((friend) => friend.xp === 0)).toHaveLength(
        3 - expectedCount
      );
      expect(alpaca.abilityActivationsThisTurn).toEqual({
        [Trigger.friend_summoned]: expectedCount,
      });
    }
  );
});

describe("fireShopFaint", () => {
  it("summons nothing in the shop, where there is no opposing team", () => {
    const board = new Board([pet({ type:  "Rat", level: 3 }), pet({ type:  "Horse" })]);
    const result = fireShopFaint(board, 0, PET_REGISTRY);

    expect(result[0]).toBeNull();
    expect(result[1]).toMatchObject({ type: "Horse", attack: 1 });
  });
});
