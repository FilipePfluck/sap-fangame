import { prisma } from "@/lib/prisma";

// The user's game in progress, or null. A user has at most one (see startGame).
export async function findActiveGameId(userId: string): Promise<string | null> {
  const game = await prisma.game.findFirst({
    where: { playerId: userId, status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });
  return game?.id ?? null;
}

// Board states point at turns, so they go first. Submitted teams stay: other
// players are matched against them. Does nothing unless it's the user's active game.
export async function deleteActiveGame(userId: string, gameId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    // The lock End Turn takes (see lockCurrentTurn): a turn being ended finishes
    // first, and one that comes after finds no game.
    await tx.$queryRaw`SELECT "id" FROM "Game" WHERE "id" = ${gameId} FOR UPDATE`;
    const game = await tx.game.findFirst({ where: { id: gameId, playerId: userId, status: "ACTIVE" } });
    if (!game) return;

    await tx.boardState.deleteMany({ where: { gameId } });
    await tx.battle.deleteMany({ where: { gameId } });
    await tx.gameTurn.deleteMany({ where: { gameId } });
    await tx.game.delete({ where: { id: gameId } });
  });
}
