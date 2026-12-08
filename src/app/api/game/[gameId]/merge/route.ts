import { auth } from "@/auth";
import { prisma, toPrismaJson } from "@/lib/prisma";
import { Board } from "@/lib/board/board";
import { mergePets, mergeError, levelUpRewardEarned } from "@/lib/board/merge";
import { applyFrozenFlags, getRewardTier } from "@/lib/game/shop";
import { FrozenPositionsShape } from "@/lib/game/frozen-shape";
import { PET_REGISTRY, SHOP_PET_POOL } from "@/lib/pets";
import { resolveLevelUp } from "@/lib/game/shop-ability";
import { z } from "zod";
import { AbilityContext, ApiBoard, ShopState } from "@/lib/types";
import { getLastBoardState } from "@/lib/board/getLastBoardState";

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

  const petFrom = state.board[from];
  const petTo = state.board[to];

  if (!petFrom) {
    return Response.json({ error: "No pet at source position" }, { status: 400 });
  }
  if (!petTo) {
    return Response.json({ error: "No pet at target position" }, { status: 400 });
  }
  const error = mergeError(petFrom, petTo);
  if (error) {
    return Response.json({ error }, { status: 400 });
  }

  const preMergeLevel = petTo.level;
  const merged = mergePets(petFrom, petTo);
  const didLevelUp = merged.level > preMergeLevel;

  const currentBoard: ApiBoard = [...state.board];
  currentBoard[to] = merged;
  currentBoard[from] = null;
  const currentShop: ShopState = applyFrozenFlags(state.shop, frozenPetPositions, frozenFoodPositions);

  const board = new Board(currentBoard);
  const pet = board.get(to);
  if (pet == null) throw new Error("Pet not found");
  
  const ctx: AbilityContext = {
    source: pet,
    sourceIndex: to,
    level: pet.getLevel(),
    team: board,
    shop: currentShop,
  };
  
  if (didLevelUp) {
    resolveLevelUp(
      ctx,
      {
        rewardTier: getRewardTier(state.turn.turnNumber),
        rewardPool: SHOP_PET_POOL,
        petRegistry: PET_REGISTRY,
        earnsReward: levelUpRewardEarned(petFrom, petTo),
      }
    );
  }

  const boardState = await prisma.boardState.create({
    data: {
      gameId,
      turnId: state.turnId,
      boardState: toPrismaJson(board.getData()),
      shopState: ctx.shop!,
      goldRemaining: state.goldRemaining + (ctx.gold?.delta ?? 0),
    },
  });

  return Response.json({
    board: boardState.boardState,
    shop: boardState.shopState,
    gold: boardState.goldRemaining,
  });
}
