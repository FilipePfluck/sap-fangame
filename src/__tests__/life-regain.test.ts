import { describe, it, expect } from "vitest";
import { livesAtTurnStart } from "@/lib/game/life-regain";

describe("livesAtTurnStart", () => {
  it.each([
    { lost: "one life", lives: 4, expected: 5 },
    { lost: "two lives", lives: 3, expected: 4 },
    { lost: "no lives", lives: 5, expected: 5 },
  ])("starts turn 3 with $expected lives after losing $lost", ({ lives, expected }) => {
    expect(livesAtTurnStart(3, lives)).toBe(expected);
  });

  it.each([2, 4, 5, 10])("gives nothing back at the start of turn %i", (turn) => {
    expect(livesAtTurnStart(turn, 4)).toBe(4);
  });
});
