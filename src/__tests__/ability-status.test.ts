import { describe, it, expect } from "vitest";
import { getAbilityStatus, getTeamPetTooltipText } from "@/lib/pets/ability-status";
import { PET_REGISTRY } from "@/lib/pets";
import { simulateBattle } from "@/lib/game/battle";
import { Trigger, type PetData } from "@/lib/types";
import { pet } from "./helpers";

const LEVELS = [1, 2, 3];

describe("ability limits", () => {
  it.each([
    { used: 0, left: 3 },
    { used: 2, left: 1 },
    { used: 3, left: 0 },
    { used: 7, left: 0 },
  ])("a Rabbit has $left uses left after $used", ({ used, left }) => {
    const rabbit = pet({ type: "Rabbit", abilityActivationsThisTurn: { [Trigger.ate_food]: used } });
    expect(getAbilityStatus(rabbit)).toEqual({
      isCounter: false,
      short: `${left}`,
      description: `Uses left: ${left}/3 per turn.`,
    });
  });

  it("has every use left for a pet saved without activations", () => {
    const rabbit = { ...pet({ type: "Rabbit" }), abilityActivationsThisTurn: undefined } as unknown as PetData;
    expect(getAbilityStatus(rabbit)?.short).toBe("3");
  });

  // The number is written in both the pet's description and its limit.
  it.each(Object.keys(PET_REGISTRY))("match the description of %s", (type) => {
    const { description } = PET_REGISTRY[type];
    for (const level of LEVELS) {
      const text = typeof description === "function" ? description(level) : description;
      const works = text.match(/Works (\d+) times? (per turn|per battle)/);
      const status = getAbilityStatus(pet({ type, level }));
      const limit = status && !status.isCounter ? status.description : null;
      expect(limit).toBe(works && `Uses left: ${works[1]}/${works[1]} ${works[2]}.`);
    }
  });
});

describe("ability counters", () => {
  it.each([
    { type: "Wolverine", trigger: Trigger.hurt, count: 0, progress: "0/4" },
    { type: "Wolverine", trigger: Trigger.hurt, count: 3, progress: "3/4" },
    { type: "Wolverine", trigger: Trigger.hurt, count: 4, progress: "0/4" },
    { type: "Wolverine", trigger: Trigger.hurt, count: 5, progress: "1/4" },
    { type: "Flounder", trigger: Trigger.ate_food, count: 1, progress: "1/2" },
  ])("$type is at $progress after $count", ({ type, trigger, count, progress }) => {
    const counting = pet({ type, abilityActivationsThisTurn: { [trigger]: count } });
    expect(getAbilityStatus(counting)).toEqual({
      isCounter: true,
      short: progress,
      description: `Progress: ${progress}.`,
    });
  });

  it("start over in battle on the step the ability activates", () => {
    const { steps } = simulateBattle(
      [pet({ attack: 0, health: 50 }), pet({ type: "Wolverine", attack: 5, health: 7 })],
      [pet({ health: 50 }), pet({ health: 50 })]
    );
    const firstSteps = steps.slice(0, 6);
    expect(firstSteps.map((step) => getAbilityStatus(step.attackerTeam[1])?.short)).toEqual([
      "0/4", "1/4", "2/4", "3/4", "0/4", "1/4",
    ]);
    expect(firstSteps.map((step) => step.defenderTeam[1].health)).toEqual([50, 50, 50, 50, 47, 47]);
  });
});

it("a pet with neither a limit nor a counter has no status", () => {
  expect(getAbilityStatus(pet({ type: "Ant" }))).toBeNull();
});

it("a team pet's tooltip ends with its ability's status", () => {
  expect(getTeamPetTooltipText(pet({ type: "Hippo" }))).toMatch(/\nUses left: 3\/3 per battle\.$/);
});
