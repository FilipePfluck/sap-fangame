import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { AbilityContext, Team, Trigger } from "@/lib/types";
import { fireTrigger } from "@/lib/game/shop-ability";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/pets/pet";
import { LocatedPet } from "@/lib/pets/locatedPet";

describe("Horse", () => {
  it.each([
    { level: 1, result: { tempAttack: 1 } },
    { level: 2, result: { tempAttack: 2 } },
    { level: 3, result: { tempAttack: 3 } },
  ])(
    "gives summoned pets +$level attack at level $level",
    ({ level, result }) => {
      const { steps } = simulateBattle(
        [pet({ type: "Cricket" }), pet({ type: "Horse", level })],
        [pet()]
      );

      expect(steps[1].attackerTeam[0]).toMatchObject(result);
    }
  );

  it("records Horse's shop buff as temporary attack", () => {
    const board = new Board([pet({ type: "Horse", level: 2 }), pet()]);
    const horse = board.get(0) as PetInstance;

    const ctx: AbilityContext = {
      source: new LocatedPet(board.get(1)!, Team.PLAYER, 1),
      self: new LocatedPet(horse, Team.PLAYER, 0),
      level: horse.getLevel(),
      team: board,
    };

    fireTrigger(Trigger.summoned, ctx);

    console.log(board.get(1)?.toString());

    expect(board.get(1)?.getAttack()).toBe(3);
    expect(board.get(1)?.getTempStats()).toEqual([2, 0]);
  });
});
