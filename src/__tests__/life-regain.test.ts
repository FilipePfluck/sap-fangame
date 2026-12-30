import { describe, it, expect } from "vitest";
import { LIFE_REGAIN_TURN, livesAtTurnStart } from "@/lib/game/life-regain";

describe("livesAtTurnStart", () => {
  it("gives back a life at the start of turn 3 after losing one", () => {
    expect(LIFE_REGAIN_TURN).toBe(3);
    expect(livesAtTurnStart(3, 4, true)).toBe(5);
  });

  it("gives back only one life after losing two", () => {
    expect(livesAtTurnStart(3, 3, true)).toBe(4);
  });

  it("gives nothing back to a player who hasn't lost a life", () => {
    expect(livesAtTurnStart(3, 5, false)).toBe(5);
  });

  it.each([2, 4, 5, 10])("gives nothing back at the start of turn %i", (turn) => {
    expect(livesAtTurnStart(turn, 4, true)).toBe(4);
  });

  it("does not bring back a run with no lives left", () => {
    expect(livesAtTurnStart(3, 0, true)).toBe(0);
  });
});
