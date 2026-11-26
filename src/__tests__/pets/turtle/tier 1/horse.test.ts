import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";
import { petToString } from "@/lib/utils/flavor-text";
import { AbilityContext, PetData, Trigger } from "@/lib/types";
import { fireTrigger } from "@/lib/game/shop-ability";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/pets/pet";

describe("Horse", () => {
  it.each([
    { level: 1, result: "Zombie Cricket (2/1)" },
    { level: 2, result: "Zombie Cricket (3/1)" },
    { level: 3, result: "Zombie Cricket (4/1)" },
  ])(
    "gives summoned pets +$level attack at level $level",
    ({ level, result }) => {
      // NOTE: Test can fail due to Cricket being incorrectly implemented
      // Sloth kills Cricket, Cricket summons 1/1 Zombie Cricket, test confirms Horse provides an appropriate buff
      const { steps } = simulateBattle(
        [pet({ type: "Cricket" }), pet({ type: "Horse", attack: 2, level })],
        [pet({ attack: 2, health: 10 })]
      );

      expect(petToString(steps[1].attackerTeam[0])).toBe(result);
    }
  );

  it("records Horse's shop buff as temporary attack", () => {
    const board = new Board([pet({ type: "Horse", level: 2 }), pet()]);
    const horse = board.get(0) as PetInstance;

    const ctx: AbilityContext = {
      source: board.get(1)!,
      sourceIndex: 1,
      self: horse,
      selfIndex: 0,
      level: horse.getLevel(),
      team: board,
    };

    fireTrigger(Trigger.summoned, ctx);

    expect(board.get(1)?.getAttack()).toBe(3);
    expect(board.get(1)?.getTempStats()).toEqual([2, 0]);
  });
});
