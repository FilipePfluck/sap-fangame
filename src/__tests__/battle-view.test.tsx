import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import BattleView from "@/app/arena/[gameId]/BattleView";
import { pet } from "./helpers";
import type { PetData } from "@/lib/types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/app/actions/game", () => ({ startGame: vi.fn() }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function showBattle(attackerTeam: PetData[], defenderTeam: PetData[]) {
  const battleData = {
    opponentTeam: defenderTeam,
    opponentName: "Ann",
    result: "WIN" as const,
    steps: [{ attackerTeam, defenderTeam, description: "Battle start" }],
  };
  act(() =>
    root.render(<BattleView battleData={battleData} gameWon={false} gameLost={false} onBackToShop={() => {}} />)
  );
}

describe("BattleView", () => {
  it("shows the level and exp of pets on both teams", () => {
    showBattle([pet({ type: "Ant", xp: 3 })], [pet({ type: "Duck", xp: 5 })]);
    expect(container.textContent).toContain("Lv2 · 3xp");
    expect(container.textContent).toContain("Lv3 · 5xp");
  });
});
