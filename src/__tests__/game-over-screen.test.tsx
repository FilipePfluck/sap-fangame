import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import GameOverScreen from "@/app/arena/[gameId]/GameOverScreen";
import type { PetData } from "@/lib/types";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

// Only what the screen reads, so the test doesn't depend on how pets are built.
function pet(type: string): PetData {
  return { type, attack: 1, health: 1, xp: 0, perk: null } as PetData;
}

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  push.mockClear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  const finalTeam = [pet("Duck"), null, pet("Ant"), pet("Fish"), null];
  act(() => root.render(<GameOverScreen finalTeam={finalTeam} turn={7} trophies={1} />));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function buttonWithText(text: string): HTMLButtonElement {
  return [...container.querySelectorAll("button")].find((b) => b.textContent === text)!;
}

describe("GameOverScreen", () => {
  it("says the run is over, with the turn and trophies", () => {
    expect(container.textContent).toContain("Game Over");
    expect(container.textContent).toContain("Out of lives on turn 7 with 1 trophy.");
  });

  it("shows the final team without empty slots, front pet on the right", () => {
    const team = container.querySelector('[aria-label="Final team"]')!;
    const names = [...team.querySelectorAll("img")].map((img) => img.getAttribute("alt"));
    expect(names).toEqual(["Fish", "Ant", "Duck"]);
  });

  it("Play Again opens the pack menu", () => {
    act(() => buttonWithText("Play Again").click());
    expect(push).toHaveBeenCalledWith("/packs");
  });

  it("Back to Menu goes home", () => {
    act(() => buttonWithText("Back to Menu").click());
    expect(push).toHaveBeenCalledWith("/");
  });
});
