import { describe, it, expect } from "vitest";
import { addLevelUpReward, getRewardTier, MAX_SHOP_SLOTS } from "@/lib/game/shop";
import { PET_REGISTRY, SHOP_PET_POOL } from "@/lib/pets";
import  { ShopState, Trigger } from "@/lib/types";
import { pet } from "../helpers";
import { EMPTY_SHOP, EventHandler } from "@/lib/game/eventHandler";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { applyFoodEffect } from "@/lib/foods/food";
import { Chocolate } from "@/lib/foods";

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
      expect(shop.shopPets.length).toBe(2);
      expect(shop.shopPets[0].type).not.toBe(shop.shopPets[1].type);
    });

    it("are from the next tier", () => {
      const petTier = shop.shopPets.map(
        (pet) =>
          SHOP_PET_POOL.find((staticPet) => staticPet.name == pet.type)!.tier
      );

      for (const tier of petTier) expect(tier).toBe(2);
    });

    it("share a chainId", () => {
      expect(shop.shopPets.every((p) => p.chainId === "c1")).toBe(true);
    });

    it("are unfrozen", () => {
      expect(shop.shopPets.every((p) => !p.frozen)).toBe(true);
    });
  });


  it("appends after existing shop pets without changing them", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const shop = { shopPets: [{ type: "Sloth", frozen: true }], shopFoods: [] };
    const updated = addLevelUpReward({ board, pack: SHOP_PET_POOL, shop, turn: 1 });

    expect(updated.shopPets).toHaveLength(3);
    expect(updated.shopPets[0]).toEqual({ type: "Sloth", frozen: true });
  });

  it("deletes unfrozen items to fit the whole reward in a full shop", () => {
    const board = new Board([pet()]);
    const initialShop: ShopState = {
      shopPets: [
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
      shopFoods: [],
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

    expect(shop.shopPets).toHaveLength(MAX_SHOP_SLOTS);
    expect(shop.shopPets.filter((p) => p.chainId === "c1")).toHaveLength(2);

    // with no foods to delete, the rightmost two pets were evicted
    expect(shop.shopPets.map((p) => p.type)).not.toContain("Old9");
    expect(shop.shopPets.map((p) => p.type)).not.toContain("Old8");
    expect(shop.shopPets.map((p) => p.type)).toContain("Old0");
    expect(shop.shopPets.map((p) => p.type)).toContain("Old7");
  });

  it("frozen items win: only as many reward pets as fit are stocked, unchained", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const initialShop = {
      shopPets: [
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
      shopFoods: [],
    };
    const shop = addLevelUpReward({
      board,
      pack: SHOP_PET_POOL,
      shop: initialShop,
      turn: 1,
    });

    expect(shop.shopPets).toHaveLength(MAX_SHOP_SLOTS);
    expect(shop.shopPets[MAX_SHOP_SLOTS - 1].chainId).toBeUndefined();
  });

  it("adds nothing when every slot is frozen", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const initialShop = {
      shopPets: [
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
      shopFoods: [],
    };
    const shop = addLevelUpReward({
      board,
      pack: SHOP_PET_POOL,
      shop: initialShop,
      turn: 1,
    });

    expect(shop.shopPets.every((p) => p.type === "Sloth")).toBe(true);
    expect(shop.shopPets).toHaveLength(MAX_SHOP_SLOTS);
  });

  it("stocking pets deletes foods from the leftmost food before any pets", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const initialShop = {
      shopPets: [
        { type: "Old0", frozen: false },
        { type: "Old1", frozen: false },
        { type: "Old2", frozen: false },
        { type: "Old3", frozen: false },
        { type: "Old4", frozen: false },
        { type: "Old5", frozen: false },
        { type: "Old6", frozen: false },
      ],
      shopFoods: [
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

    expect(shop.shopFoods.map((f) => f.type)).toEqual(["Garlic"]);
    expect(shop.shopPets.filter((p) => p.type.startsWith("Old"))).toHaveLength(7);
  });

  it("evicts foods too once no unfrozen pets remain", () => {
    const board = new Board([pet()]);
    board.get(0)?.logEvent(Trigger.earned_shop_reward);
    const initialShop: ShopState = {
      shopPets: [
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
        { type: "Sloth", frozen: true },
      ],
      shopFoods: [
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


    expect(shop.shopFoods).toHaveLength(0);
    expect(shop.shopPets.filter((p) => p.chainId === "c1")).toHaveLength(2);
  });
});

describe("leveling in shop", () => {
  describe("earns a level-up reward from", () => {
    it("from food experience", () => {
      const board = new Board([pet({ xp: 1 })]);
      expect(board.getEventsFor(Trigger.earned_shop_reward).length).toBe(0);

      applyFoodEffect(Chocolate, board, 0, PET_REGISTRY);
      expect(board.getEventsFor(Trigger.earned_shop_reward).length).toBe(1);
    });

    it("from buying pets onto existing pets", () => {
      const board = new Board([pet({ type: "Sloth", xp: 1 })]);
      expect(board.getEventsFor(Trigger.earned_shop_reward).length).toBe(0);

      board.buy(pet({ type: "Sloth" }), 0);
      expect(board.getEventsFor(Trigger.earned_shop_reward).length).toBe(1);
    });

    it.each([
      { desc: "at level 1 to level 2", pets: [pet({ xp: 1 }), pet({ xp: 1 })] },
      {
        desc: "at level 1 and 2 to level 3",
        pets: [pet({ xp: 1 }), pet({ xp: 4 })],
      },
    ])("from merging $desc", ({ pets }) => {
      const board = new Board(pets);
      expect(board.getEventsFor(Trigger.earned_shop_reward).length).toBe(0);

      board.merge(0, 1);
      expect(board.getEventsFor(Trigger.earned_shop_reward).length).toBe(1);
    });

    it("from pet abilities", () => {
      const board = new Board([pet({ xp: 1 }), pet({ type: "Alpaca" })]);
      expect(board.get(0)?.getLoggedEvents(Trigger.earned_shop_reward)).toBe(0);

      new EventHandler(board, { team: board }).activateFor(Trigger.summoned, [
        LocatedPet.fromIndex(board, 0),
      ]);
      expect(board.get(0)?.getLoggedEvents(Trigger.earned_shop_reward)).toBe(1);
    });
  });

  describe("does not earn a level-up reward from", () => {
    it("when merging two level-2 pets", () => {
      const board = new Board([pet({ xp: 2 }), pet({ xp: 2 })]);
      expect(board.getEventsFor(Trigger.earned_shop_reward).length).toBe(0);

      board.merge(0, 1);
      expect(board.getEventsFor(Trigger.earned_shop_reward).length).toBe(0);
    });
  });
});
