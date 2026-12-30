import type { Prisma } from "@prisma/client";

// Thrown when an End Turn request arrives for a turn that has already ended,
// for example a double click or a second tab.
export class TurnAlreadyEndedError extends Error {}

// Locks the game's row until the transaction ends, so End Turn requests for one
// game run one at a time. Then throws TurnAlreadyEndedError unless `turnId` is
// still the game's latest turn and the game is still being played.
export async function lockCurrentTurn(
  tx: Prisma.TransactionClient,
  gameId: string,
  turnId: string
): Promise<void> {
  await tx.$queryRaw`SELECT "id" FROM "Game" WHERE "id" = ${gameId} FOR UPDATE`;

  const game = await tx.game.findUnique({ where: { id: gameId }, select: { status: true } });
  const latestTurn = await tx.gameTurn.findFirst({
    where: { gameId },
    orderBy: { turnNumber: "desc" },
    select: { id: true },
  });
  if (game?.status !== "ACTIVE" || latestTurn?.id !== turnId) throw new TurnAlreadyEndedError();
}
