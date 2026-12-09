import { auth } from "@/auth";
import { prisma, toPrismaJson } from "@/lib/prisma";
import { Board } from "@/lib/board/board";
import { addLevelUpReward, applyFrozenFlags } from "@/lib/game/shop";
import { FrozenPositionsShape } from "@/lib/game/frozen-shape";
import { SHOP_PET_POOL } from "@/lib/pets";
import { z } from "zod";
import { ShopState, Trigger } from "@/lib/types";
import { getLastBoardState } from "@/lib/board/getLastBoardState";
import { EventHandler } from "@/lib/game/eventHandler";

const MergeSchema = z.object({
  from: z.number().int().min(0).max(4),
  to: z.number().int().min(0).max(4),
  ...FrozenPositionsShape,
});

// TODO - Overhaul this -- too much internal logic, rather than referencing external methods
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
  const parsed = MergeSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
  }

  const { from, to, frozenPetPositions, frozenFoodPositions } = parsed.data;

  if (from === to) {
    return Response.json({ error: "Source and target are the same" }, { status: 400 });
  }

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

  try {
    const board = new Board(state.board);
    board.merge(from, to);

    let shop: ShopState = applyFrozenFlags(
      state.shop,
      frozenPetPositions,
      frozenFoodPositions
    );

    const pet = board.get(to);
    if (pet?.getLoggedEvents(Trigger.earned_shop_reward)) {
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
        shopState: ctx.shop,
        goldRemaining: state.goldRemaining + ctx.gold.delta,
      },
    });

    return Response.json({
      board: boardState.boardState,
      shop: boardState.shopState,
      gold: boardState.goldRemaining,
    });
  } catch (error) {
    if (error instanceof Error) {
      return Response.json({ error: error.message }, { status: 400 });
    } else {
      return Response.json({ error: "Unknown error" }, { status: 400 });
    }
  }
}
