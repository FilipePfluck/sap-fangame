import { auth } from "@/auth";
import { prisma, toPrismaJson } from "@/lib/prisma";
import { PET_REGISTRY, SHOP_PET_POOL } from "@/lib/pets";
import { addLevelUpReward, applyFrozenFlags } from "@/lib/game/shop";
import { FrozenPositionsShape } from "@/lib/game/frozen-shape";
import { getPetCost } from "@/lib/game/costs";
import { createPet } from "@/lib/pets/pet";
import { z } from "zod";
import { AbilityContext, ShopState, Trigger } from "@/lib/types";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";
import { getLastBoardState } from "@/lib/board/getLastBoardState";

const BuyPetSchema = z.object({
  shopPosition: z.number().int().min(0).max(9),
  boardPosition: z.number().int().min(0).max(4),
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
  const parsed = BuyPetSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const {
    shopPosition,
    boardPosition,
    frozenPetPositions,
    frozenFoodPositions,
  } = parsed.data;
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

  const shopPet = shopNow.shopPets[shopPosition];
  if (!shopPet) {
    return Response.json({ error: "Invalid shop position" }, { status: 400 });
  }

  const cost = getPetCost(shopPet);
  if (state.goldRemaining < cost) {
    return Response.json({ error: "Not enough gold" }, { status: 400 });
  }

  const petDef = PET_REGISTRY[shopPet.type];
  if (!petDef) {
    return Response.json({ error: "Unknown pet type" }, { status: 400 });
  }

  const freshPet = createPet(petDef, shopPet.tempHealthBonus);

  try {
    const board = new Board(state.board);
    const pet = board.buy(freshPet, boardPosition);

    // Buying one half of a chained level-up reward removes the other half.
    const newShopPets = shopNow.shopPets.filter(
      (p, i) =>
        i !== shopPosition &&
        !(shopPet.chainId && p.chainId === shopPet.chainId)
    );
    let shop: ShopState = {
      shopPets: newShopPets,
      shopFoods: shopNow.shopFoods,
    };

    const ctx: Partial<AbilityContext> = {
      team: board,
      shop: shop,
      bought: { pet: pet.getStatic() },
    };

    if (pet.getLoggedEvents(Trigger.earned_shop_reward)) {
      shop = addLevelUpReward({
        pack: SHOP_PET_POOL,
        board,
        shop,
        turn: state.turn.turnNumber,
      });
    }

    new EventHandler(board, ctx).fireAllStoredTriggers();

    const boardState = await prisma.boardState.create({
      data: {
        gameId,
        turnId: state.turnId,
        boardState: toPrismaJson(ctx.team!.getData()),
        shopState: shop,
        goldRemaining: state.goldRemaining - cost + (ctx.gold?.delta ?? 0),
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
