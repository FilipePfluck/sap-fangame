"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiBoard, PetData, ShopState } from "@/lib/types";
import { getPetTooltipText, PET_REGISTRY } from "@/lib/pets";
import { FOOD_REGISTRY, getFoodTooltipText } from "@/lib/foods";
import { isFoodTargeted } from "@/lib/foods/food";
import { getFoodCost, getPetCost } from "@/lib/game/costs";
import { PetInstance } from "@/lib/pets/pet";
import { FOOD_SPRITES, PET_SPRITES } from "@/lib/sprites";
import ShopItem from "./ShopItem";
import BoardSlot from "./BoardSlot";
import BattleView from "./Battle/BattleView";
import { HUD } from "@/app/arena/[gameId]/Shop/HUD/HUD";
import { ErrorBanner } from "@/app/arena/[gameId]/Shop/HUD/ErrorBanner";
import PackViewer from "@/app/arena/[gameId]/Shop/PackViewer";
import { ActionsBar } from "@/app/arena/[gameId]/Shop/ActionsBar/ActionsBar";

function frozenFromShop(shop: ShopState) {
  return {
    pets: new Set(shop.shopPets.flatMap((p, i) => (p.frozen ? [i] : []))),
    foods: new Set(shop.shopFoods.flatMap((f, i) => (f.frozen ? [i] : []))),
  };
}

const PET_MAP = PET_REGISTRY;
const FOOD_MAP = FOOD_REGISTRY;

export type BattleData = {
  opponentTeam: PetData[];
  opponentName: string | null;
  result: "WIN" | "DRAW" | "LOSS";
  steps: Array<{
    attackerTeam: PetData[];
    defenderTeam: PetData[];
    description: string;
  }>;
};

export type NextState = {
  board: ApiBoard;
  shop: ShopState;
  gold: number;
  lives: number;
  trophies: number;
  turn: number;
};

export type FrozenBody = {
  frozenPetPositions: number[];
  frozenFoodPositions: number[];
};

export type Phase = "shop" | "battle";

type GameClientProps = {
  gameId: string;
  initialBoard: ApiBoard;
  initialShop: ShopState;
  initialGold: number;
  initialLives: number;
  initialTrophies: number;
  initialTurn: number;
};

export default function GameClient({
  gameId,
  initialBoard,
  initialShop,
  initialGold,
  initialLives,
  initialTrophies,
  initialTurn,
}: GameClientProps) {
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>("shop");
  const [apiBoard, setApiBoard] = useState<ApiBoard>(initialBoard);
  const [shop, setShop] = useState<ShopState>(initialShop);
  const [gold, setGold] = useState(initialGold);
  const [lives, setLives] = useState(initialLives);
  const [trophies, setTrophies] = useState(initialTrophies);
  const [turn, setTurn] = useState(initialTurn);

  const [selectedItem, setSelectedItem] = useState<{
    kind: "pet" | "food";
    index: number;
  } | null>(null);
  const [selectedBoardIndex, setSelectedBoardIndex] = useState<number | null>(
    null
  );
  const [frozenPets, setFrozenPets] = useState<Set<number>>(() => {
    return frozenFromShop(initialShop).pets;
  });
  const [frozenFoods, setFrozenFoods] = useState<Set<number>>(
    () => frozenFromShop(initialShop).foods
  );
  const frozenBody: FrozenBody = {
    frozenPetPositions: [...frozenPets],
    frozenFoodPositions: [...frozenFoods],
  };

  const [battleData, setBattleData] = useState<BattleData | null>(null);
  const [nextState, setNextState] = useState<NextState | null>(null);
  const [gameWon, setGameWon] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [packViewerOpen, setPackViewerOpen] = useState(false);

  const selectedFoodDef =
    selectedItem?.kind === "food"
      ? FOOD_MAP[shop.shopFoods[selectedItem.index]?.type]
      : undefined;
  const selectedFoodNeedsTarget =
    !selectedFoodDef || isFoodTargeted(selectedFoodDef);

  function handleSelectShopPet(index: number) {
    setSelectedBoardIndex(null);
    setSelectedItem((prev) =>
      prev?.kind === "pet" && prev.index === index
        ? null
        : { kind: "pet", index }
    );
  }

  function handleSelectShopFood(index: number) {
    setSelectedBoardIndex(null);
    setSelectedItem((prev) =>
      prev?.kind === "food" && prev.index === index
        ? null
        : { kind: "food", index }
    );
  }

  function handleFreezeToggle(kind: "pet" | "food", index: number) {
    if (kind === "pet") {
      setFrozenPets((prev) => {
        const next = new Set(prev);
        if (next.has(index)) next.delete(index);
        else next.add(index);
        return next;
      });
    } else {
      setFrozenFoods((prev) => {
        const next = new Set(prev);
        if (next.has(index)) next.delete(index);
        else next.add(index);
        return next;
      });
    }
  }

  function handleContextMenu(
    e: React.MouseEvent,
    kind: "pet" | "food",
    index: number
  ) {
    e.preventDefault();
    handleFreezeToggle(kind, index);
  }

  async function handleBoardSlotClick(boardPosition: number) {
    if (selectedItem) {
      if (selectedItem.kind === "food" && !selectedFoodNeedsTarget) {
        setError("This food picks its own targets — use Buy");
        return;
      }

      if (selectedItem.kind === "pet") {
        await handleBuyPet(selectedItem.index, boardPosition);
      } else {
        await handleBuyFood(selectedItem.index, boardPosition);
      }
    } else {
      const pet = apiBoard[boardPosition];
      if (!pet) return;
      setSelectedBoardIndex((prev) =>
        prev === boardPosition ? null : boardPosition
      );
    }
  }

  async function updateState(res: Response) {
    const data = await res.json();
    setLoading(false); // Async portion complete

    if (!res.ok) {
      setError(data.error ?? "Something went wrong");
      return;
    }

    console.log("Updating state!");
    console.log("New API board:");
    console.log(data.board);
    setApiBoard(data.board);
    setShop(data.shop);
    setGold(data.gold);
    const { pets, foods } = frozenFromShop(data.shop);
    setFrozenPets(pets);
    setFrozenFoods(foods);
    setSelectedBoardIndex(null);
    setSelectedItem(null);
  }

  async function handleBuyPet(shopPosition: number, boardPosition: number) {
    setLoading(true);
    const res = await fetch(`/api/game/${gameId}/buy-pet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopPosition, boardPosition, ...frozenBody }),
    });
    await updateState(res);
  }

  async function handleBuyFood(shopPosition: number, boardPosition?: number) {
    setLoading(true);
    const res = await fetch(`/api/game/${gameId}/buy-food`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopPosition, boardPosition, ...frozenBody }),
    });
    await updateState(res);
  }

  async function handleMove(targetPosition: number) {
    setLoading(true);
    const res = await fetch(`/api/game/${gameId}/reorder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from: selectedBoardIndex,
        to: targetPosition,
        ...frozenBody,
      }),
    });
    await updateState(res);
  }

  async function handleMerge(targetPosition: number) {
    setLoading(true);
    const res = await fetch(`/api/game/${gameId}/merge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from: selectedBoardIndex,
        to: targetPosition,
        ...frozenBody,
      }),
    });
    await updateState(res);
  }

  async function handleSellPet() {
    setLoading(true);
    const res = await fetch(`/api/game/${gameId}/sell-pet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        boardPosition: selectedBoardIndex,
        ...frozenBody,
      }),
    });
    await updateState(res);
  }

  function handleBackToShop() {
    if (nextState && nextState.lives > 0) {
      setApiBoard(nextState.board);
      setShop(nextState.shop);
      setGold(nextState.gold);
      setLives(nextState.lives);
      setTrophies(nextState.trophies);
      setTurn(nextState.turn);
      const nextShop = nextState.shop;
      const { pets, foods } = frozenFromShop(nextShop);
      setFrozenPets(pets);
      setFrozenFoods(foods);
      setBattleData(null);
      setNextState(null);
      setSelectedItem(null);
      setSelectedBoardIndex(null);
      setPhase("shop");
    } else {
      router.refresh();
    }
  }

  const hasShopSelection = selectedItem !== null;
  const hasBoardSelection =
    selectedBoardIndex !== null && selectedItem === null;

  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 dark:bg-black font-sans py-8 px-4">
      <div className="w-full max-w-2xl flex flex-col gap-6">
        <ErrorBanner error={error} setError={setError}></ErrorBanner>
        <HUD lives={lives} trophies={trophies} turn={turn} gold={gold}></HUD>

        {phase === "shop" ? (
          <>
            {/* Board */}
            <div>
              <p className="text-xs text-zinc-400 mb-2 uppercase tracking-wide">
                Your Team
              </p>
              <div className="flex gap-2 justify-center">
                {Array.from({ length: 5 }, (_, displayIdx) => {
                  const i = 4 - displayIdx;
                  const pet = apiBoard[i];
                  const isOtherSlot =
                    hasBoardSelection && i !== selectedBoardIndex;
                  const canMerge =
                    isOtherSlot &&
                    pet !== null &&
                    PetInstance.getMergeError(
                      new PetInstance(pet),
                      new PetInstance(apiBoard[selectedBoardIndex!]!)
                    ) === "";
                  return (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <BoardSlot
                        pet={pet}
                        sprite={pet ? (PET_SPRITES[pet.type] ?? null) : null}
                        isSelected={selectedBoardIndex === i}
                        isTargetable={
                          hasShopSelection &&
                          (selectedItem!.kind === "pet"
                            ? true
                            : pet !== null && selectedFoodNeedsTarget)
                        }
                        onClick={() => handleBoardSlotClick(i)}
                      />
                      {pet && (
                        <span className="text-xs text-zinc-400">
                          sells {pet.sellValue}g
                        </span>
                      )}
                      {isOtherSlot && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleMove(i)}
                            disabled={loading}
                            className="text-xs px-2 py-0.5 rounded bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-40 transition-colors"
                          >
                            Move
                          </button>
                          {canMerge && (
                            <button
                              onClick={() => handleMerge(i)}
                              disabled={loading}
                              className="text-xs px-2 py-0.5 rounded bg-purple-500 text-white hover:bg-purple-600 disabled:opacity-40 transition-colors"
                            >
                              Merge
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {selectedBoardIndex !== null && apiBoard[selectedBoardIndex] && (
                <div className="flex justify-center mt-3">
                  <button
                    onClick={handleSellPet}
                    disabled={loading}
                    className="px-4 py-1.5 rounded-lg bg-green-600 text-white text-sm hover:bg-green-700 disabled:opacity-40 transition-colors"
                  >
                    Sell (+{apiBoard[selectedBoardIndex]!.sellValue}g)
                  </button>
                </div>
              )}
            </div>

            {/* Shop */}
            <div className="flex gap-4 min-w-0">
              {/* Pet shop */}
              <div className="min-w-0">
                <p className="text-xs text-zinc-400 mb-3 uppercase tracking-wide">
                  Pet Shop
                </p>
                <div className="flex gap-3 pb-8 overflow-x-auto">
                  {shop.shopPets.map((pet, i) => {
                    const def = PET_MAP[pet.type];
                    const atk = def?.baseAttack ?? "?";
                    const hp =
                      (def?.baseHealth ?? 0) + (pet.tempHealthBonus ?? 0);
                    return (
                      <ShopItem
                        key={i}
                        name={pet.type}
                        sprite={PET_SPRITES[pet.type] ?? null}
                        subtitle={`${atk}/${hp}`}
                        price={getPetCost(pet)}
                        discounted={!!pet.discount}
                        description={getPetTooltipText(def, 1)}
                        chained={!!pet.chainId}
                        isSelected={
                          selectedItem?.kind === "pet" &&
                          selectedItem.index === i
                        }
                        isFrozen={frozenPets.has(i)}
                        onSelect={() => handleSelectShopPet(i)}
                        onFreeze={() => handleFreezeToggle("pet", i)}
                        onContextMenu={(e) => handleContextMenu(e, "pet", i)}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Food shop */}
              <div className="shrink-0">
                <p className="text-xs text-zinc-400 mb-3 uppercase tracking-wide">
                  Food Shop
                </p>
                <div className="flex gap-3 pb-8 overflow-x-auto">
                  {shop.shopFoods.map((food, i) => {
                    const def = FOOD_MAP[food.type];
                    let subtitle = "";
                    if (def?.perk) {
                      subtitle = "Perk";
                    } else if (def) {
                      const multiplier = food.multiplier ?? 1;
                      const attackBonus =
                        (def.effect?.attack ?? 0) * multiplier;
                      const healthBonus =
                        (def.effect?.health ?? 0) * multiplier;
                      if (attackBonus && healthBonus)
                        subtitle = `+${attackBonus}/+${healthBonus}`;
                      else if (attackBonus) subtitle = `+${attackBonus} atk`;
                      else if (healthBonus) subtitle = `+${healthBonus} hp`;
                    }
                    return (
                      <ShopItem
                        key={i}
                        name={food.type}
                        sprite={FOOD_SPRITES[food.type] ?? null}
                        subtitle={subtitle}
                        price={def ? getFoodCost(food, def) : 0}
                        discounted={!!food.discount}
                        description={getFoodTooltipText(def)}
                        isSelected={
                          selectedItem?.kind === "food" &&
                          selectedItem.index === i
                        }
                        isFrozen={frozenFoods.has(i)}
                        onSelect={() => handleSelectShopFood(i)}
                        onFreeze={() => handleFreezeToggle("food", i)}
                        onBuy={
                          def && !isFoodTargeted(def)
                            ? () => handleBuyFood(i)
                            : undefined
                        }
                        onContextMenu={(e) => handleContextMenu(e, "food", i)}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <ActionsBar
              gold={gold}
              gameId={gameId}
              loading={loading}
              frozenBody={frozenBody}
              setLoading={setLoading}
              updateState={updateState}
              setError={setError}
              setBattleData={setBattleData}
              setNextState={setNextState}
              setGameWon={setGameWon}
              setPhase={setPhase}
              setPackViewerOpen={setPackViewerOpen}
            />
            <PackViewer open={packViewerOpen} setOpen={setPackViewerOpen} />
          </>
        ) : (
          battleData && (
            <BattleView
              battleData={battleData}
              gameWon={gameWon}
              onBackToShop={handleBackToShop}
            />
          )
        )}
      </div>
    </div>
  );
}
