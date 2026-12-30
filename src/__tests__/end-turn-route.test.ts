// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/game/[gameId]/end/route";

// An in-memory stand-in for the tables End Turn uses. Transactions run one at
// a time, as the game row lock makes them.
const db = vi.hoisted(() => {
  type Row = Record<string, unknown>;
  const state = {
    users: [] as Row[],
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
    user: { findUnique: byId(state.users) },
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
      state.users.push({ id: "player", name: "Ann", nameKey: "ann" });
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

const session = { user: { id: "player", name: "Name at login", email: "player@example.com" } };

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
  it("is the player's current name, not the one from when they logged in", async () => {
    await endTurn(1);
    expect(db.submittedTeams[0].playerName).toBe("Ann");
  });
});

describe("End Turn for a player who hasn't chosen a name", () => {
  it("is refused without playing the turn", async () => {
    Object.assign(db.users[0], { name: null, nameKey: null });
    expect((await endTurn(1)).status).toBe(403);
    expect(db.battles).toHaveLength(0);
    expect(db.submittedTeams).toHaveLength(0);
  });
});

// The board is empty, so every battle is a loss.
describe("the life given back at the start of turn 3", () => {
  it("is saved on the new turn and sent to the player", async () => {
    const turn2 = await (await endTurn(1)).json();
    const turn3 = await (await endTurn(2)).json();
    expect(turn2.nextState.lives).toBe(4);
    expect(turn3.nextState.lives).toBe(4);
    expect(db.turns.map((turn) => turn.lives)).toEqual([4, 3, 4]);
  });
});
