import { describe, it, expect } from "vitest";
import { addLevelUpReward, getRewardTier, MAX_SHOP_SLOTS } from "@/lib/game/shop";
import { levelUpRewardEarned } from "@/lib/board/merge";
import { SHOP_PET_POOL } from "@/lib/pets";
import  { ShopState, Trigger } from "@/lib/types";
import { pet } from "../helpers";
import { EMPTY_SHOP } from "@/lib/game/eventHandler";
import { Board } from "@/lib/board/board";

describe("getRewardTier", () => {
  it("is one above the highest unlocked tier", () => {
    expect(getRewardTier(1)).toBe(2);
    expect(getRewardTier(5)).toBe(4); // tiers 1-3 unlocked on turn 5
  });
  it("caps at tier 6", () => {
    expect(getRewardTier(11)).toBe(6);
    expect(getRewardTier(20)).toBe(6);
  });
});

describe("addLevelUpReward", () => {
  describe("by default", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const shop = addLevelUpReward(
      {
        board,
        pack: SHOP_PET_POOL,
        shop: EMPTY_SHOP,
        turn: 1,
      },
      "c1"
    );

    it("adds two distinct pets", () => {
      expect(shop.pets.length).toBe(2);
      expect(shop.pets[0].type).not.toBe(shop.pets[1].type);
    });

    it("are from the next tier", () => {
      const petTier = shop.pets.map(
        (pet) =>
          SHOP_PET_POOL.find((staticPet) => staticPet.name == pet.type)!.tier
      );

      for (const tier of petTier) expect(tier).toBe(2);
    });

    it("share a chainId", () => {
      expect(shop.pets.every((p) => p.chainId === "c1")).toBe(true);
    });

    it("are unfrozen", () => {
      expect(shop.pets.every((p) => !p.frozen)).toBe(true);
    });
  });


  it("appends after existing shop pets without changing them", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const shop = { pets: [{ type: "Sloth", frozen: true }], foods: [] };
    const updated = addLevelUpReward({ board, pack: SHOP_PET_POOL, shop, turn: 1 });

    expect(updated.pets).toHaveLength(3);
    expect(updated.pets[0]).toEqual({ type: "Sloth", frozen: true });
  });

  it("deletes unfrozen items to fit the whole reward in a full shop", () => {
    const board = new Board([pet()]);
    const initialShop: ShopState = {
      pets: [
        { type: "Old0", frozen: false },
        { type: "Old1", frozen: false },
        { type: "Old2", frozen: false },
        { type: "Old3", frozen: false },
        { type: "Old4", frozen: false },
        { type: "Old5", frozen: false },
        { type: "Old6", frozen: false },
        { type: "Old7", frozen: false },
        { type: "Old8", frozen: false },
        { type: "Old9", frozen: false },
      ],
      foods: [],
    };
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const shop = addLevelUpReward(
      {
        board,
        pack: SHOP_PET_POOL,
        shop: initialShop,
        turn: 1,
      },
      "c1"
    );

    expect(shop.pets).toHaveLength(MAX_SHOP_SLOTS);
    expect(shop.pets.filter((p) => p.chainId === "c1")).toHaveLength(2);

    // with no foods to delete, the rightmost two pets were evicted
    expect(shop.pets.map((p) => p.type)).not.toContain("Old9");
    expect(shop.pets.map((p) => p.type)).not.toContain("Old8");
    expect(shop.pets.map((p) => p.type)).toContain("Old0");
    expect(shop.pets.map((p) => p.type)).toContain("Old7");
  });

  it("frozen items win: only as many reward pets as fit are stocked, unchained", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const initialShop = {
      pets: [
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
      ],
      foods: [],
    };
    const shop = addLevelUpReward({
      board,
      pack: SHOP_PET_POOL,
      shop: initialShop,
      turn: 1,
    });

    expect(shop.pets).toHaveLength(MAX_SHOP_SLOTS);
    expect(shop.pets[MAX_SHOP_SLOTS - 1].chainId).toBeUndefined();
  });

  it("adds nothing when every slot is frozen", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const initialShop = {
      pets: [
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
      ],
      foods: [],
    };
    const shop = addLevelUpReward({
      board,
      pack: SHOP_PET_POOL,
      shop: initialShop,
      turn: 1,
    });

    expect(shop.pets.every((p) => p.type === "Sloth")).toBe(true);
    expect(shop.pets).toHaveLength(MAX_SHOP_SLOTS);
  });

  it("stocking pets deletes foods from the leftmost food before any pets", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const initialShop = {
      pets: [
        { type: "Old0", frozen: false },
        { type: "Old1", frozen: false },
        { type: "Old2", frozen: false },
        { type: "Old3", frozen: false },
        { type: "Old4", frozen: false },
        { type: "Old5", frozen: false },
        { type: "Old6", frozen: false },
      ],
      foods: [
        { type: "Apple", frozen: false },
        { type: "Honey", frozen: false },
        { type: "Garlic", frozen: false },
      ],
    };
    const shop = addLevelUpReward({
      board,
      pack: SHOP_PET_POOL,
      shop: initialShop,
      turn: 1,
    });

    expect(shop.foods.map((f) => f.type)).toEqual(["Garlic"]);
    expect(shop.pets.filter((p) => p.type.startsWith("Old"))).toHaveLength(7);
  });

  it("evicts foods too once no unfrozen pets remain", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const initialShop: ShopState = {
      pets: [
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
      ],
      foods: [
        { type: "Apple", frozen: false },
        { type: "Honey", frozen: false },
      ],
    };

    const shop = addLevelUpReward(
      {
        board,
        pack: SHOP_PET_POOL,
        shop: initialShop,
        turn: 1,
      },
      "c1"
    );


    expect(shop.foods).toHaveLength(0);
    expect(shop.pets.filter((p) => p.chainId === "c1")).toHaveLength(2);
  });
});

describe("levelUpRewardEarned", () => {
  it("a merge that reaches 2 XP earns a reward", () => {
    expect(levelUpRewardEarned(pet({ xp: 1, level: 1 }), pet({ xp: 0, level: 1 }))).toBe(true);
  });
  it("merging two level-2 pets does not, regardless of xp", () => {
    expect(levelUpRewardEarned(pet({ xp: 2, level: 2 }), pet({ xp: 2, level: 2 }))).toBe(false);
    expect(levelUpRewardEarned(pet({ xp: 4, level: 2 }), pet({ xp: 4, level: 2 }))).toBe(false);
  });
  it("level 2 + level 1 reaching 5 XP earns a reward", () => {
    expect(levelUpRewardEarned(pet({ xp: 4, level: 2 }), pet({ xp: 0, level: 1 }))).toBe(true);
  });
  it("no reward when the merge does not level up", () => {
    expect(levelUpRewardEarned(pet({ xp: 0, level: 1 }), pet({ xp: 0, level: 1 }))).toBe(false);
    expect(levelUpRewardEarned(pet({ xp: 2, level: 2 }), pet({ xp: 0, level: 1 }))).toBe(false);
  });
});

describe.todo("leveling in shop", () => {
  describe("stocks level-up reward by default", () => {
    it("from food experience", () => {});
    it("from buying pets onto existing pets", () => {});
    it("from merging pets on board", () => {});
    it("from pet abilities", () => {});
  })
  it("stocks a level-up reward by default", () => {});
  it("stocks nothing when earnsReward is false", () => {});
});
