import { describe, it, expect } from "vitest";
import { AbilityStatusKind, getAbilityStatus, getTeamPetTooltipText } from "@/lib/pets/ability-status";
import { PET_REGISTRY } from "@/lib/pets";
import { simulateBattle } from "@/lib/game/battle";
import { LimitPeriod, Trigger, type PetData } from "@/lib/types";
import { pet } from "./helpers";

const LEVELS = [1, 2, 3];

describe("uses left", () => {
  it.each([
    { used: 0, left: 3 },
    { used: 2, left: 1 },
    { used: 3, left: 0 },
    { used: 7, left: 0 },
  ])("is $left for a Rabbit after $used uses", ({ used, left }) => {
    const rabbit = pet({ type: "Rabbit", abilityActivationsThisTurn: { [Trigger.ate_food]: used } });
    expect(getAbilityStatus(rabbit)).toEqual({ kind: AbilityStatusKind.Limit, left, limit: 3, per: LimitPeriod.Turn });
  });

  it.each(LEVELS)("grows with level for a level %i Ox", (level) => {
    expect(getAbilityStatus(pet({ type: "Ox", level }))).toMatchObject({ left: level, limit: level });
  });

  it("is full for a pet saved without counts", () => {
    const rabbit = { ...pet({ type: "Rabbit" }), abilityActivationsThisTurn: undefined } as unknown as PetData;
    expect(getAbilityStatus(rabbit)).toMatchObject({ left: 3 });
  });

  it("is in the tooltip", () => {
    expect(getTeamPetTooltipText(pet({ type: "Hippo" }))).toMatch(/\nUses left: 3\/3 per battle\.$/);
  });
});

// The number is written in both the description and the limit.
describe("limits match descriptions", () => {
  it.each(Object.keys(PET_REGISTRY))("%s", (type) => {
    const { description } = PET_REGISTRY[type];
    for (const level of LEVELS) {
      const text = typeof description === "function" ? description(level) : description;
      const works = text.match(/Works (\d+) times? per (turn|battle)/);
      const status = getAbilityStatus(pet({ type, level }));
      const limit = status?.kind === AbilityStatusKind.Limit ? { limit: status.limit, per: status.per } : null;
      expect(limit).toEqual(works && { limit: Number(works[1]), per: works[2] });
    }
  });
});

describe("counters", () => {
  it.each([
    [0, 0],
    [1, 1],
    [3, 3],
    [4, 0],
    [5, 1],
  ])("after %i friends hurt, a Wolverine is at %i of 4", (hurt, current) => {
    const wolverine = pet({ type: "Wolverine", abilityActivationsThisTurn: { [Trigger.hurt]: hurt } });
    expect(getAbilityStatus(wolverine)).toEqual({ kind: AbilityStatusKind.Counter, current, required: 4 });
  });

  it("starts over in battle on the step Wolverine's ability activates", () => {
    const { steps } = simulateBattle(
      [pet({ attack: 0, health: 50 }), pet({ type: "Wolverine", attack: 5, health: 7 })],
      [pet({ health: 50 }), pet({ health: 50 })]
    );
    const firstSteps = steps.slice(0, 6);
    expect(firstSteps.map((step) => getAbilityStatus(step.attackerTeam[1]))).toMatchObject(
      [0, 1, 2, 3, 0, 1].map((current) => ({ current }))
    );
    expect(firstSteps.map((step) => step.defenderTeam[1].health)).toEqual([50, 50, 50, 50, 47, 47]);
  });

  it("is 1 of 2 for a Flounder that has eaten once", () => {
    const flounder = pet({ type: "Flounder", abilityActivationsThisTurn: { [Trigger.ate_food]: 1 } });
    expect(getAbilityStatus(flounder)).toEqual({ kind: AbilityStatusKind.Counter, current: 1, required: 2 });
  });
});

it("a pet with neither a limit nor a counter has no status", () => {
  expect(getAbilityStatus(pet({ type: "Ant" }))).toBeNull();
});
