import { auth } from "@/auth";
import { prisma, toPrismaJson } from "@/lib/prisma";
import { Board } from "@/lib/board/board";
import { FrozenPositionsShape } from "@/lib/game/frozen-shape";
import { z } from "zod";
import { AbilityContext } from "@/lib/types";
import { getLastBoardState } from "@/lib/board/getLastBoardState";
import { EventHandler } from "@/lib/game/eventHandler";

const SellPetSchema = z.object({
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
  const parsed = SellPetSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
  }

  const { boardPosition } = parsed.data;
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

  const pet = state.board[boardPosition];
  if (!pet) {
    return Response.json({ error: "No pet at board position" }, { status: 400 });
  }

  const baseGoldGain = pet.sellValue;
  const board = new Board(state.board);
  const shop = state.shop;
  const ctx: Partial<AbilityContext> = { shop };
  board.sell(boardPosition, ctx);

  const goldDelta = ctx.gold?.delta ?? 0;

  const boardState = await prisma.boardState.create({
    data: {
      gameId,
      turnId: state.turnId,
      boardState: toPrismaJson(ctx.team!.getData()),
      shopState: shop,
      goldRemaining: state.goldRemaining + baseGoldGain + goldDelta,
    },
  });

  return Response.json({
    board: boardState.boardState,
    shop: boardState.shopState,
    gold: boardState.goldRemaining,
  });
}
