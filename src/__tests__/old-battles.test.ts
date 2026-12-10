import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { RUNS_WITH_REPLAYS, runsWithoutReplays, type RunSummary } from "@/lib/game/old-battles";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));

const deleteOldBattles = vi.hoisted(() => vi.fn());
vi.mock("@/lib/game/old-battles", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/game/old-battles")>()),
  deleteOldBattles,
}));

// `count` runs for one player, made a day apart; run-0 is the oldest.
function runsFor(playerId: string, count: number): RunSummary[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${playerId}-run-${i}`,
    playerId,
    createdAt: new Date(Date.UTC(2026, 0, 1 + i)),
  }));
}

describe("runsWithoutReplays", () => {
  it("keeps every run while a player has RUNS_WITH_REPLAYS or fewer", () => {
    expect(runsWithoutReplays(runsFor("ann", RUNS_WITH_REPLAYS))).toEqual([]);
  });

  it("picks only the runs older than a player's RUNS_WITH_REPLAYS newest", () => {
    const runs = runsFor("ann", RUNS_WITH_REPLAYS + 2);
    expect(new Set(runsWithoutReplays(runs))).toEqual(new Set(["ann-run-0", "ann-run-1"]));
  });

  it("counts each player's runs separately", () => {
    const runs = [...runsFor("ann", RUNS_WITH_REPLAYS + 1), ...runsFor("bob", 3)];
    expect(runsWithoutReplays(runs)).toEqual(["ann-run-0"]);
  });

  it("does not depend on the order runs are given in", () => {
    const runs = runsFor("ann", 5).reverse();
    expect(new Set(runsWithoutReplays(runs, 3))).toEqual(new Set(["ann-run-0", "ann-run-1"]));
  });

  it("breaks createdAt ties by id", () => {
    const sameTime = new Date(Date.UTC(2026, 0, 1));
    const runs = ["b", "a", "c"].map((id) => ({ id, playerId: "ann", createdAt: sameTime }));
    expect(runsWithoutReplays(runs, 2)).toEqual(["a"]);
  });
});

describe("GET /api/cron/delete-old-battles", () => {
  const url = "http://localhost/api/cron/delete-old-battles";

  beforeEach(() => {
    deleteOldBattles.mockReset().mockResolvedValue(4);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  async function get(headers: Record<string, string> = {}) {
    const { GET } = await import("@/app/api/cron/delete-old-battles/route");
    return GET(new Request(url, { headers }));
  }

  it("deletes old battles when called with the cron secret", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    const response = await get({ authorization: "Bearer s3cret" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ deleted: 4 });
    expect(deleteOldBattles).toHaveBeenCalledOnce();
  });

  it("refuses a wrong secret", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    const response = await get({ authorization: "Bearer guess" });
    expect(response.status).toBe(401);
    expect(deleteOldBattles).not.toHaveBeenCalled();
  });

  it("refuses everyone while CRON_SECRET is unset", async () => {
    vi.stubEnv("CRON_SECRET", "");
    const response = await get({ authorization: "Bearer " });
    expect(response.status).toBe(401);
    expect(deleteOldBattles).not.toHaveBeenCalled();
  });
});
