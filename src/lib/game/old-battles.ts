import { prisma } from "@/lib/prisma";

// Each player's newest runs that keep their battles, so recent replays (and
// shared replay codes) keep working. Older runs lose theirs to the nightly job.
export const RUNS_WITH_REPLAYS = 10;

export type RunSummary = { id: string; playerId: string; createdAt: Date };

// The runs whose battles can be deleted: all but each player's `keep` newest.
// Ties on createdAt are broken by id, so the same runs are picked every night.
export function runsWithoutReplays(runs: readonly RunSummary[], keep = RUNS_WITH_REPLAYS): string[] {
  const runsByPlayer = new Map<string, RunSummary[]>();
  for (const run of runs) {
    const playerRuns = runsByPlayer.get(run.playerId) ?? [];
    playerRuns.push(run);
    runsByPlayer.set(run.playerId, playerRuns);
  }

  return [...runsByPlayer.values()].flatMap((playerRuns) =>
    playerRuns
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
      .slice(keep)
      .map((run) => run.id)
  );
}

// Deletes the battles of every run past each player's RUNS_WITH_REPLAYS newest.
// The runs themselves stay. Returns how many battles were deleted.
export async function deleteOldBattles(): Promise<number> {
  const runs = await prisma.game.findMany({ select: { id: true, playerId: true, createdAt: true } });
  const gameIds = runsWithoutReplays(runs);
  if (gameIds.length === 0) return 0;

  const { count } = await prisma.battle.deleteMany({ where: { gameId: { in: gameIds } } });
  return count;
}
