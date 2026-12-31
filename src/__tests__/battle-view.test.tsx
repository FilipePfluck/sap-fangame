import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { GameStatus } from "@prisma/client";
import BattleView from "@/app/arena/[gameId]/BattleView";
import { pet } from "./helpers";
import { Trigger, type PetData } from "@/lib/types";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const startGame = vi.hoisted(() => vi.fn());
vi.mock("@/app/actions/game", () => ({ startGame }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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

// A battle the player loses: their whole team faints in the second step.
function showBattle(attackerTeam: PetData[], defenderTeam: PetData[], gameStatus: GameStatus = "ACTIVE") {
  const battleData = {
    opponentTeam: defenderTeam,
    opponentName: "Ann",
    result: "LOSS" as const,
    steps: [
      { attackerTeam, defenderTeam, description: "Battle start" },
      { attackerTeam: [], defenderTeam, description: "Battle end" },
    ],
  };
  act(() =>
    root.render(<BattleView battleData={battleData} gameStatus={gameStatus} onBackToShop={() => {}} />)
  );
}

const finishBattle = () => act(() => vi.runAllTimers());

function getButton(text: string): HTMLButtonElement | undefined {
  return [...container.querySelectorAll("button")].find((button) => button.textContent === text);
}

describe("a pet's card in battle", () => {
  it("shows level and exp on both teams", () => {
    showBattle([pet({ type: "Ant", xp: 3 })], [pet({ type: "Duck", xp: 5 })]);
    expect(container.textContent).toContain("Lv2 · 3xp");
    expect(container.textContent).toContain("Lv3 · 5xp");
  });

  it("shows ability limits and counters on both teams", () => {
    showBattle(
      [pet({ type: "Snake", abilityActivationsThisTurn: { [Trigger.after_attack]: 2 } })],
      [pet({ type: "Wolverine", abilityActivationsThisTurn: { [Trigger.hurt]: 5 } })]
    );
    const indicator = (label: string) => container.querySelector(`[aria-label="${label}"]`)?.textContent;
    expect(indicator("Uses left: 3/5 per battle.")).toBe("3");
    expect(indicator("Progress: 1/4.")).toBe("1/4");
  });

  it("shows no indicator without a limit or counter", () => {
    showBattle([pet({ type: "Ant" })], [pet({ type: "Duck" })]);
    expect(container.querySelector('[role="img"][title]')).toBeNull();
  });
});

describe("the end of a run", () => {
  const TEAM = [pet({ type: "Duck" }), pet({ type: "Ant" }), pet({ type: "Fish" })];
  const showLastBattle = (gameStatus: GameStatus) => showBattle(TEAM, [pet({ type: "Pig" })], gameStatus);

  it("shows You Lose only once the battle has played", () => {
    showLastBattle("LOST");
    expect(container.textContent).not.toContain("You Lose!");
    finishBattle();
    expect(container.textContent).toContain("You Lose!");
    expect(getButton("Back to Shop")).toBeUndefined();
  });

  it("shows the team that went into the last battle", () => {
    showLastBattle("LOST");
    finishBattle();
    const pets = container.querySelectorAll('[aria-label="Final team"] img');
    expect([...pets].map((img) => img.getAttribute("alt"))).toEqual(["Duck", "Ant", "Fish"]);
  });

  it("shows You Won, without the final team", () => {
    showLastBattle("WON");
    finishBattle();
    expect(container.textContent).toContain("You Won!");
    expect(container.textContent).not.toContain("Final Team");
  });

  it.each(["WON", "LOST"] as const)("offers Back to Menu and Play Again when %s", async (gameStatus) => {
    showLastBattle(gameStatus);
    finishBattle();
    act(() => getButton("Back to Menu")!.click());
    expect(push).toHaveBeenCalledWith("/");
    await act(async () => getButton("Play Again")!.click());
    expect(startGame).toHaveBeenCalledOnce();
  });

  it("goes back to the shop while the run is active", () => {
    showLastBattle("ACTIVE");
    finishBattle();
    expect(container.textContent).not.toMatch(/You (Lose|Won)!/);
    expect(getButton("Back to Shop")).toBeDefined();
  });
});
