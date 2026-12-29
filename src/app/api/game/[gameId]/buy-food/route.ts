import { auth } from "@/auth";
import { prisma, toPrismaJson } from "@/lib/prisma";
import { FOOD_REGISTRY } from "@/lib/foods";
import { PET_REGISTRY, SHOP_PET_POOL } from "@/lib/pets";
import { applyFoodEffect } from "@/lib/foods/food";
import { addLevelUpReward, applyFrozenFlags } from "@/lib/game/shop";
import { FrozenPositionsShape } from "@/lib/game/frozen-shape";
import { getFoodCost } from "@/lib/game/costs";
import { z } from "zod";
import { getLastBoardState } from "@/lib/board/getLastBoardState";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";
import { ShopState, Trigger } from "@/lib/types";

const BuyFoodSchema = z.object({
  shopPosition: z.number().int().min(0).max(9),
  // Omitted for foods that pick their own targets (see needsTarget).
  boardPosition: z.number().int().min(0).max(4).optional(),
  ...FrozenPositionsShape,
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ gameId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { gameId } = await params;

  const body = await request.json().catch(() => null);
  const parsed = BuyFoodSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
  }

  const { shopPosition, boardPosition, frozenPetPositions, frozenFoodPositions } = parsed.data;
  const [game, state] = await Promise.all([
    prisma.game.findUnique({ where: { id: gameId } }),
    getLastBoardState(gameId),
  ]);
  if (!game || game.playerId !== session.user.id) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (!state) {
    return Response.json({ error: "Game state not found" }, { status: 404 });
  }
  const shopNow = applyFrozenFlags(
    state.shop,
    frozenPetPositions,
    frozenFoodPositions
  );

  const shopFood = shopNow.shopFoods[shopPosition];
  if (!shopFood) {
    return Response.json({ error: "Invalid shop position" }, { status: 400 });
  }

  const foodDef = FOOD_REGISTRY[shopFood.type];
  if (!foodDef) {
    return Response.json({ error: "Unknown food type" }, { status: 400 });
  }

  const board = new Board(state.board);

  const cost = getFoodCost(shopFood, foodDef);
  if (state.goldRemaining < cost) {
    return Response.json({ error: "Not enough gold" }, { status: 400 });
  }

  try {
    applyFoodEffect(
      foodDef,
      board,
      boardPosition,
      PET_REGISTRY,
      shopFood.multiplier
    );

    const newShopFoods = [...shopNow.shopFoods];
    newShopFoods.splice(shopPosition, 1);

    let shop: ShopState = {
      shopPets: shopNow.shopPets,
      shopFoods: newShopFoods,
    };

    const shopRewards = board.getEventsFor(Trigger.earned_shop_reward).length;
    for (let i = 0; i < shopRewards; i++) {
      shop = addLevelUpReward({
        pack: SHOP_PET_POOL,
        board,
        shop,
        turn: state.turn.turnNumber,
      });
    }

    const ctx = { gold: { delta: 0 }, shop };
    new EventHandler(board, ctx).fireAllStoredTriggers();

    const boardState = await prisma.boardState.create({
      data: {
        gameId,
        turnId: state.turnId,
        boardState: toPrismaJson(board.getData()),
        shopState: shop,
        goldRemaining: state.goldRemaining - cost + ctx.gold.delta,
      },
    });

    return Response.json({
      board: boardState.boardState,
      shop: boardState.shopState,
      gold: boardState.goldRemaining,
    });

  } catch (error) {
    if (error instanceof Error)
      return Response.json({ error: error.message }, { status: 400 });
    else
      return Response.json({ error: "Something went wrong" }, { status: 400 });
  }
}
