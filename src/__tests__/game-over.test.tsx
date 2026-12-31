import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import BattleView from "@/app/arena/[gameId]/BattleView";
import type { PetData } from "@/lib/types";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const startGame = vi.hoisted(() => vi.fn());
vi.mock("@/app/actions/game", () => ({ startGame }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Only what the screen reads, so the test doesn't depend on how pets are built.
const pet = (type: string) => ({ type, attack: 1, health: 1, xp: 0, perk: null }) as PetData;

const TEAM = [pet("Duck"), pet("Ant"), pet("Fish")];
const START = { attackerTeam: TEAM, defenderTeam: [pet("Pig")], description: "Start" };
const END = { attackerTeam: [], defenderTeam: [pet("Pig")], description: "End" };

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.useFakeTimers();
  push.mockClear();
  startGame.mockClear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

function showLoss(gameLost: boolean) {
  const battleData = { opponentTeam: [], opponentName: null, result: "LOSS" as const, steps: [START, END] };
  act(() =>
    root.render(
      <BattleView battleData={battleData} gameWon={false} gameLost={gameLost} onBackToShop={() => {}} />
    )
  );
}

const finishBattle = () => act(() => vi.runAllTimers());

function getButton(text: string): HTMLButtonElement | undefined {
  return [...container.querySelectorAll("button")].find((button) => button.textContent === text);
}

describe("losing the last life", () => {
  it("shows You Lose only once the battle has played", () => {
    showLoss(true);
    expect(container.textContent).not.toContain("You Lose!");
    finishBattle();
    expect(container.textContent).toContain("You Lose!");
    expect(getButton("Back to Shop")).toBeUndefined();
  });

  it("shows the team that went into the last battle", () => {
    showLoss(true);
    finishBattle();
    const pets = container.querySelectorAll('[aria-label="Final team"] img');
    expect([...pets].map((img) => img.getAttribute("alt"))).toEqual(["Duck", "Ant", "Fish"]);
  });

  it("offers Back to Menu and Play Again", async () => {
    showLoss(true);
    finishBattle();
    act(() => getButton("Back to Menu")!.click());
    expect(push).toHaveBeenCalledWith("/");
    await act(async () => getButton("Play Again")!.click());
    expect(startGame).toHaveBeenCalledOnce();
  });
});

it("goes back to the shop after a loss with lives left", () => {
  showLoss(false);
  finishBattle();
  expect(container.textContent).not.toContain("You Lose!");
  expect(getButton("Back to Shop")).toBeDefined();
});
