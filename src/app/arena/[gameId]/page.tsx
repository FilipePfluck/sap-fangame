import { prisma } from "@/lib/prisma";
import { requireNamedPlayer } from "@/lib/player";
import { redirect, notFound } from "next/navigation";
import GameClient from "./GameClient";
import { getLastBoardState } from "@/lib/board/getLastBoardState";

export default async function ArenaPage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await params;
  const playerId = await requireNamedPlayer();

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game || game.playerId !== playerId) notFound();

  if (game.status !== "ACTIVE") redirect("/");

  const state = await getLastBoardState(gameId);
  if (!state) notFound();

  return (
    <GameClient
      key={`${gameId}-${state.turn.turnNumber}`}
      gameId={gameId}
      initialBoard={state.board}
      initialShop={state.shop}
      initialGold={state.goldRemaining}
      initialLives={state.turn.lives}
      initialTrophies={state.turn.trophies}
      initialTurn={state.turn.turnNumber}
    />
  );
}
