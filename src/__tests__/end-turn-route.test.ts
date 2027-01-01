// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/game/[gameId]/end/route";
import { STARTING_LIVES } from "@/lib/rules";
import { pet } from "./helpers";

// An in-memory stand-in for the tables End Turn uses. Transactions run one at
// a time, as the game row lock makes them.
const db = vi.hoisted(() => {
  type Row = Record<string, unknown>;
  const state = {
    games: [] as Row[],
    turns: [] as Row[],
    boardStates: [] as Row[],
    battles: [] as Row[],
    submittedTeams: [] as Row[],
  };
  let nextId = 0;
  const create = (rows: Row[]) => async ({ data }: { data: Row }) => {
    const row = { id: `row-${nextId++}`, createdAt: new Date(nextId), ...data };
    rows.push(row);
    return row;
  };
  const byId = (rows: Row[]) => async ({ where }: { where: { id: string } }) =>
    rows.find((row) => row.id === where.id) ?? null;
  const update = (rows: Row[]) => async ({ where, data }: { where: { id: string }; data: Row }) =>
    Object.assign(rows.find((row) => row.id === where.id)!, data);
  const latest = (rows: Row[]) => async ({ where }: { where: { gameId: string } }) =>
    rows.filter((row) => row.gameId === where.gameId).at(-1) ?? null;

  const client = {
    game: { findUnique: byId(state.games), update: update(state.games) },
    gameTurn: { findFirst: latest(state.turns), create: create(state.turns), update: update(state.turns) },
    boardState: {
      create: create(state.boardStates),
      findFirst: async ({ where }: { where: { gameId: string } }) => {
        const boardState = await latest(state.boardStates)({ where });
        return boardState && { ...boardState, turn: state.turns.find((turn) => turn.id === boardState.turnId) };
      },
    },
    battle: { findFirst: latest(state.battles), create: create(state.battles) },
    submittedTeam: { create: create(state.submittedTeams) },
    // The game lock and matchmaking, which finds no other players here.
    $queryRaw: async () => [],
    $transaction: undefined as unknown as (run: (tx: unknown) => Promise<unknown>) => Promise<unknown>,
  };
  let queue: Promise<unknown> = Promise.resolve();
  client.$transaction = (run) => {
    const result = queue.then(() => run(client));
    queue = result.catch(() => {});
    return result;
  };

  return {
    ...state,
    client,
    reset() {
      for (const rows of Object.values(state)) rows.length = 0;
      state.games.push({ id: "game", playerId: "player", status: "ACTIVE" });
      state.turns.push({ id: "turn-1", gameId: "game", turnNumber: 1, lives: 5, trophies: 0 });
      state.boardStates.push({
        id: "board-1",
        gameId: "game",
        turnId: "turn-1",
        boardState: [],
        shopState: { shopPets: [], shopFoods: [] },
        goldRemaining: 0,
      });
    },
  };
});

const session = vi.hoisted(() => ({ user: { id: "player", name: null as string | null, email: "player@example.com" } }));

vi.mock("@/lib/prisma", () => ({
  prisma: db.client,
  toPrismaJson: (value: unknown) => JSON.parse(JSON.stringify(value)),
}));
vi.mock("@/auth", () => ({ auth: async () => session }));

function endTurn(turnNumber: number) {
  const request = new Request("http://localhost/api/game/game/end", {
    method: "POST",
    body: JSON.stringify({ turnNumber }),
  });
  return POST(request, { params: Promise.resolve({ gameId: "game" }) });
}

beforeEach(() => {
  db.reset();
  session.user.name = null;
});

describe("End Turn sent twice at once", () => {
  it("ends the turn for the first request only", async () => {
    const responses = await Promise.all([endTurn(1), endTurn(1)]);
    expect(responses.map((response) => response.status)).toEqual([200, 409]);
  });

  it("plays one battle", async () => {
    await Promise.all([endTurn(1), endTurn(1)]);
    expect(db.battles).toHaveLength(1);
  });

  it("starts one new turn", async () => {
    await Promise.all([endTurn(1), endTurn(1)]);
    expect(db.turns.map((turn) => turn.turnNumber)).toEqual([1, 2]);
  });

  it("submits one team", async () => {
    await Promise.all([endTurn(1), endTurn(1)]);
    expect(db.submittedTeams).toHaveLength(1);
  });
});

describe("End Turn for a turn that already ended", () => {
  it("is refused", async () => {
    await endTurn(1);
    expect((await endTurn(1)).status).toBe(409);
  });

  it("doesn't play the next turn", async () => {
    await endTurn(1);
    await endTurn(1);
    expect(db.battles).toHaveLength(1);
  });
});

describe("End Turn once the game is over", () => {
  it("is refused", async () => {
    db.games[0].status = "LOST";
    expect((await endTurn(1)).status).toBe(409);
  });
});

describe("the name opponents see", () => {
  it("is the player's name", async () => {
    session.user.name = "Ann";
    await endTurn(1);
    expect(db.submittedTeams[0].playerName).toBe("Ann");
  });

  it.each([
    { case: "no name", name: null },
    { case: "a blank name", name: "  " },
  ])("is Anonymous, not the email, for an account with $case", async ({ name }) => {
    session.user.name = name;
    await endTurn(1);
    expect(db.submittedTeams[0].playerName).toBe("Anonymous");
  });
});

describe("the life given back at the start of turn 3", () => {
  async function playTurns(count: number) {
    for (let turn = 1; turn <= count; turn++) {
      const { nextState } = await (await endTurn(turn)).json();
      expect(nextState.lives).toBe(db.turns.at(-1)!.lives);
    }
    return db.turns.at(-1)!.lives;
  }

  // The player's board is empty and the opponent's isn't, so they lose every battle.
  it.each([
    { turns: 1, lives: 4 },
    { turns: 2, lives: 4 },
    { turns: 3, lives: 3 },
  ])("leaves $lives lives after losing $turns battles", async ({ turns, lives }) => {
    expect(await playTurns(turns)).toBe(lives);
  });

  it("isn't given to a player who hasn't lost a life", async () => {
    db.boardStates[0].boardState = [pet({ attack: 50, health: 50 })];
    expect(await playTurns(2)).toBe(STARTING_LIVES);
  });
});
