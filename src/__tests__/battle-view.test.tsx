import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import BattleView from "@/app/arena/[gameId]/BattleView";
import { pet } from "./helpers";
import { Trigger, type PetData } from "@/lib/types";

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

  it("shows uses left and counter progress on pets of both teams", () => {
    showBattle(
      [pet({ type: "Snake", abilityActivationsThisTurn: { [Trigger.after_attack]: 2 } })],
      [pet({ type: "Wolverine", abilityActivationsThisTurn: { [Trigger.hurt]: 5 } })]
    );
    const badge = (label: string) => container.querySelector(`[aria-label="${label}"]`)?.textContent;
    expect(badge("Uses left: 3/5 per battle.")).toBe("3");
    expect(badge("Progress: 1/4.")).toBe("1/4");
  });

  it("shows no badge on a pet with neither", () => {
    showBattle([pet({ type: "Ant" })], [pet({ type: "Duck" })]);
    expect(container.querySelector('[aria-label^="Uses left"], [aria-label^="Progress"]')).toBeNull();
  });
});
