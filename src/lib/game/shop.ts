import {
  StaticPet,
  FoodType,
  ShopPet,
  ShopFood,
  ShopState,
  Trigger,
} from "@/lib/types";
import { MAX_TIER } from "@/lib/rules";
import { pickN, pickRandom } from "@/lib/utils/random";
import { SHOP_PET_POOL } from "@/lib/pets";
import { PetInstance } from "@/lib/pets/pet";
import { Board } from "@/lib/board/board";

// Hard ceiling on total shop size (pets + food combined). The turn-based
// slot counts below are just how many *new* items generateShop rolls each
// turn — abilities that stock extra pets/food (e.g. Pigeon) can push the
// shop past that normal count, but never past this combined cap.
export const MAX_SHOP_SLOTS = 10;

function getPetSlotCount(turn: number): number {
  if (turn >= 9) return 5;
  if (turn >= 5) return 4;
  return 3;
}

function getFoodSlotCount(turn: number): number {
  if (turn >= 5) return 2;
  return 1;
}

export function getTierUnlockTurn(tier: number): number {
  return tier * 2 - 1;
}

export function getUnlockedTiers(turn: number): number[] {
  const tiers: number[] = [];
  for (let tier = 1; tier <= MAX_TIER && getTierUnlockTurn(tier) <= turn; tier++) {
    tiers.push(tier);
  }
  return tiers;
}

export type GenerateShopArgs = {
  turn: number;
  pack: StaticPet[];
  foodTypes: FoodType[];
  frozenPets?: ShopPet[];
  frozenFoods?: ShopFood[];
};

export type GeneratedShop = {
  pets: ShopPet[];
  foods: ShopFood[];
};

export function generateShop({
  turn,
  pack,
  foodTypes,
  frozenPets = [],
  frozenFoods = [],
}: GenerateShopArgs): GeneratedShop {
  const unlockedTiers = getUnlockedTiers(turn);
  const petPool = pack.filter((p) => unlockedTiers.includes(p.tier));
  const foodPool = foodTypes.filter((f) => unlockedTiers.includes(f.tier));

  const petSlots = getPetSlotCount(turn);
  const foodSlots = getFoodSlotCount(turn);

  const shopPets: ShopPet[] = frozenPets.map((p) => ({ ...p, frozen: true }));
  const shopFoods: ShopFood[] = frozenFoods.map((f) => ({ ...f, frozen: true }));

  const petsToFill = petSlots - shopPets.length;
  for (let i = 0; i < petsToFill; i++) {
    if (petPool.length === 0) break;
    shopPets.push({ type: pickRandom(petPool).name, frozen: false });
  }

  const foodsToFill = foodSlots - shopFoods.length;
  for (let i = 0; i < foodsToFill; i++) {
    if (foodPool.length === 0) break;
    shopFoods.push({ type: pickRandom(foodPool).name, frozen: false });
  }

  return { pets: shopPets, foods: shopFoods };
}

// The level-up reward draws from the tier just above what's currently unlocked.
export function getRewardTier(turn: number): number {
  return Math.min(Math.max(...getUnlockedTiers(turn)) + 1, MAX_TIER);
}

function totalSlots(shop: ShopState): number {
  return shop.shopPets.length + shop.shopFoods.length;
}

// The shop items at the given positions (out-of-range positions are ignored).
export function pickFrozenItems(
  shop: ShopState,
  petPositions: number[],
  foodPositions: number[]
): { frozenPets: ShopPet[]; frozenFoods: ShopFood[] } {
  return {
    frozenPets: petPositions.filter((i) => i < shop.shopPets.length).map((i) => shop.shopPets[i]),
    frozenFoods: foodPositions.filter((i) => i < shop.shopFoods.length).map((i) => shop.shopFoods[i]),
  };
}

// Marks which shop items the player has frozen. The client only reports
// frozen positions on actions, so this syncs the flags before abilities stock
// new items.
export function applyFrozenFlags(
  shop: ShopState,
  petPositions: number[],
  foodPositions: number[]
): ShopState {
  return {
    shopPets: shop.shopPets.map((p, i) => ({ ...p, frozen: petPositions.includes(i) })),
    shopFoods: shop.shopFoods.map((f, i) => ({ ...f, frozen: foodPositions.includes(i) })),
  };
}

// Makes room for `needed` new items by deleting existing ones (mutates
// `shop`). Frozen items and `protectedItems` are never deleted, so they can
// block stocking. Stocking food pushes out pets from the rightmost pet;
// stocking pets pushes out foods from the leftmost food. If there are no
// pets to delete for food, the leftmost food goes; if there are no foods to
// delete for pets, the rightmost pet goes.
export function freeShopSlots(
  shop: ShopState,
  needed: number,
  kind: "pet" | "food",
  protectedItems: Set<object> = new Set()
): void {
  const evictOne = (list: { frozen: boolean }[], fromRight: boolean) => {
    const deletable = (item: { frozen: boolean }) => !item.frozen && !protectedItems.has(item);
    const idx = fromRight
      ? list.findLastIndex(deletable)
      : list.findIndex(deletable);
    if (idx === -1) return false;
    list.splice(idx, 1);
    return true;
  };
  while (totalSlots(shop) + needed > MAX_SHOP_SLOTS) {
    const evicted =
      kind === "food"
        ? evictOne(shop.shopPets, true) || evictOne(shop.shopFoods, false)
        : evictOne(shop.shopFoods, false) || evictOne(shop.shopPets, true);
    if (!evicted) break;
  }
}

// Stocks one food, evicting an unfrozen item if the shop is full. `justStocked`
// tracks items added by the same ability so a batch never evicts itself.
export type StockFoodOptions = Pick<ShopFood, "discount" | "multiplier">;

export function stockFood(
  shop: ShopState,
  food: FoodType,
  justStocked: Set<object>,
  { discount = 0, multiplier = 1 }: StockFoodOptions = {}
): void {
  freeShopSlots(shop, 1, "food", justStocked);
  if (totalSlots(shop) >= MAX_SHOP_SLOTS) return;
  const item: ShopFood = {
    type: food.name,
    frozen: false,
    ...(discount ? { discount } : {}),
    ...(multiplier !== 1 ? { multiplier } : {}),
  };
  shop.shopFoods.push(item);
  justStocked.add(item);
}

// TODO - Consider better option for organizing this
export type LevelUpContext = {
  board: Board;
  shop: ShopState;
  turn: number;
  pack: StaticPet[];
}

// Adds two random next-tier pets as a chained pair (buying one removes the
// other). A full shop makes room by deleting unfrozen items; frozen items win,
// so only as many as fit are added. A lone pet is just a normal shop pet, so
// it gets no chainId.
export function addLevelUpReward(
  ctx: LevelUpContext,
  chainId: string = crypto.randomUUID()
): ShopState {
  const rewardCount = ctx.board.getEventsFor(Trigger.earned_shop_reward).length;

  for (let i = 0; i < rewardCount; i++) {
    const tier = getRewardTier(ctx.turn);
    const candidates = ctx.pack.filter((p) => !p.isToken && p.tier === tier);
    const want = Math.min(2, candidates.length);

    if (want === 0) return ctx.shop;

    freeShopSlots(ctx.shop, want, "pet");
    const picks = pickN(
      candidates,
      Math.min(want, MAX_SHOP_SLOTS - totalSlots(ctx.shop))
    );

    const chained = picks.length === 2;
    for (const p of picks) {
      ctx.shop.shopPets.push({
        type: p.name,
        frozen: false,
        ...(chained ? { chainId } : {}),
      });
    }
  }

  return ctx.shop;
}
