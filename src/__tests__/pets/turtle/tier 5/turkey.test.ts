import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { simulateBattle } from "@/lib/game/battle";
import { petToString } from "@/lib/utils/flavor-text";
import { Board } from "@/lib/game/board";
import { Trigger } from "@/lib/types";

describe("Turkey", () => {
  it("permanently buffs the summoned pet in the shop", () => {
    const board = new Board([pet({ type: "Turkey", level: 2 }), pet()]);
    const ctx = {
      team: board,
      source: board.get(1)!,
      sourceIndex: 1,
      self: board.get(0)!,
      selfIndex: 0,
      level: board.get(0)!.getLevel(),
    }

    fireTrigger(Trigger.summoned, ctx);

    expect(board.get(1)?.getData()).toMatchObject({
      attack: 7,
      health: 3,
      tempAttack: 0,
      tempHealth: 0,
    })
  });

  it.each([
    { level: 1, ability: "+3/+1", result: "Zombie Cricket (4/2)" },
    { level: 2, ability: "+6/+2", result: "Zombie Cricket (7/3)" },
    { level: 3, ability: "+9/+3", result: "Zombie Cricket (10/4)" },
  ])(
    "gives the summoned friend $ability at level $level",
    ({ level, result }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Cricket",  health: 1 }),
          pet({ type: "Turkey", attack: 3, health: 4, level }),
        ],
        [pet({  health: 10 })],
        PET_REGISTRY
      );

      expect(petToString(steps[1].attackerTeam[0])).toBe(result);
    }
  );

});
