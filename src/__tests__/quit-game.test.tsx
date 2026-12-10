import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import QuitGameButton from "@/app/arena/[gameId]/QuitGameButton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
const quitGame = vi.fn(async () => {});

beforeEach(() => {
  quitGame.mockClear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<QuitGameButton gameId="game-1" quitGame={quitGame} />));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function buttonWithText(text: string): HTMLButtonElement {
  return [...container.querySelectorAll("button")].find((b) => b.textContent === text)!;
}

describe("QuitGameButton", () => {
  it("asks before abandoning", () => {
    act(() => buttonWithText("Abandon").click());
    expect(container.querySelector('[role="group"][aria-label="Abandon game"] span')!.textContent).toBe(
      "Abandon your game? It will be deleted."
    );
    expect(quitGame).not.toHaveBeenCalled();
  });

  it("abandons the game once confirmed", async () => {
    act(() => buttonWithText("Abandon").click());
    await act(async () => buttonWithText("Abandon game").click());
    expect(quitGame).toHaveBeenCalledWith("game-1");
  });

  it("goes back to the Abandon button on Keep playing", () => {
    act(() => buttonWithText("Abandon").click());
    act(() => buttonWithText("Keep playing").click());
    expect(buttonWithText("Abandon")).toBeDefined();
    expect(container.querySelector('[role="group"]')).toBeNull();
  });
});

// Records the database calls in the order they're made.
const db = vi.hoisted(() => {
  const calls: string[] = [];
  const record = (name: string, result?: unknown) =>
    vi.fn(async () => {
      calls.push(name);
      return result;
    });
  const tx = {
    $queryRaw: record("lock game"),
    game: { findFirst: vi.fn(), delete: record("delete game") },
    boardState: { deleteMany: record("delete board states") },
    battle: { deleteMany: record("delete battles") },
    gameTurn: { deleteMany: record("delete turns") },
  };
  return { calls, tx };
});
vi.mock("@/lib/prisma", () => ({
  prisma: { $transaction: (run: (tx: unknown) => Promise<unknown>) => run(db.tx) },
}));

describe("deleteActiveGame", () => {
  beforeEach(() => {
    db.calls.length = 0;
    db.tx.game.findFirst.mockReset();
  });

  it("locks the player's active game, then deletes it and everything that points at it", async () => {
    const { deleteActiveGame } = await import("@/lib/game/active-game");
    db.tx.game.findFirst.mockImplementation(async () => {
      db.calls.push("find game");
      return { id: "game-1" };
    });
    await deleteActiveGame("ann", "game-1");
    expect(db.tx.game.findFirst).toHaveBeenCalledWith({ where: { id: "game-1", playerId: "ann", status: "ACTIVE" } });
    expect(db.calls).toEqual([
      "lock game",
      "find game",
      "delete board states",
      "delete battles",
      "delete turns",
      "delete game",
    ]);
  });

  it("leaves a game alone unless it is the player's active game", async () => {
    const { deleteActiveGame } = await import("@/lib/game/active-game");
    db.tx.game.findFirst.mockResolvedValue(null);
    await deleteActiveGame("bob", "game-1");
    expect(db.calls).toEqual(["lock game"]);
  });
});
