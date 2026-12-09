import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { MAX_ROUNDS } from "@/lib/rules";


describe("simulateBattle", () => {
  it("results in DRAW when both single 1/1 Sloths fight", () => {
    const { result, steps } = simulateBattle([pet()], [pet()]);

    expect(result).toBe("DRAW");
    expect(steps).toHaveLength(2);
  });

  it("results in WIN when player has a stronger pet", () => {
    const { result } = simulateBattle([pet({ health: 2 })], [pet()]);
    expect(result).toBe("WIN");
  });

  it("results in LOSS when opponent is stronger", () => {
    const { result } = simulateBattle([pet()], [pet({ health: 2 })]);
    expect(result).toBe("LOSS");
  });

  it("results in LOSS when player team is empty", () => {
    const { result } = simulateBattle([], [pet()]);
    expect(result).toBe("LOSS");
  });

  it("results in WIN when opponent team is empty", () => {
    const { result } = simulateBattle([pet()], []);
    expect(result).toBe("WIN");
  });

  it("winning pet retains correct remaining health", () => {
    const { result, steps } = simulateBattle([pet({ attack: 2, health: 3 })], [pet()]);

    expect(result).toBe("WIN");
    expect(steps.at(-1)?.attackerTeam[0].health).toBe(2);
    expect(steps.at(-1)?.defenderTeam).toHaveLength(0);
  });

  it("records a step for start of battle and each round of combat", () => {
    const { steps } = simulateBattle([pet({ health: 3 })], [pet({ health: 3 })]);

    expect(steps).toHaveLength(4);
  });

  it("does not mutate the input teams", () => {
    const playerTeam = [pet()];
    const opponentTeam = [pet()];
    simulateBattle(playerTeam, opponentTeam);

    expect(playerTeam[0]).toMatchObject({ attack: 1, health: 1 });
    expect(opponentTeam[0]).toMatchObject({ attack: 1, health: 1 });
  });

  it("results in DRAW when both teams are empty", () => {
    const { result } = simulateBattle([], []);

    expect(result).toBe("DRAW");
  });

  it("front pet dies and next pet in team takes over", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Sloth" }), pet({ type: "Fish" })],
      [pet()]
    );

    expect(steps.at(-1)?.attackerTeam).toHaveLength(1);
    expect(steps.at(-1)?.attackerTeam[0].type).toBe("Fish");
  });

  // TODO - Recorded battle steps do not include enough granularity to verify this programmatically
  it.todo("nulls interspersed in team are treated as empty slots", () => {});

  it("step description includes attacker and defender stats", () => {
    const { steps } = simulateBattle([pet({ attack: 2, health: 3 })], [pet()]);
    const combatStep = steps[1];
    expect(combatStep.description).toContain("2/3");
    expect(combatStep.description).toContain("1/1");
  });

  it("ends in DRAW after hitting max rounds", () => {
    const { steps, result } = simulateBattle(
      [pet({ attack: 1, health: 50 }), pet()],
      [pet({ attack: 1, health: 50 }), pet()]
    );

    expect(result).toBe("DRAW");
    expect(steps.length).toBe(MAX_ROUNDS + 1); // Rounds + Start of Battle
  });
});
