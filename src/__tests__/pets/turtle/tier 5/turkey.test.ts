import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { pet } from "@/__tests__/helpers";
import { fireTrigger } from "@/lib/game/shop-ability";
import { simulateBattle } from "@/lib/game/battle";
import { Board } from "@/lib/game/board";
import { AbilityContext, Team, Trigger } from "@/lib/types";
import { LocatedPet } from "@/lib/pets/locatedPet";

describe("Turkey", () => {
  it("permanently buffs the summoned pet in the shop", () => {
    const board = new Board([pet({ type: "Turkey", level: 2 }), pet()]);
    const ctx: AbilityContext = {
      team: board,
      source: new LocatedPet(board.get(1)!, Team.PLAYER, 1),
      self: new LocatedPet(board.get(0)!, Team.PLAYER, 0),
      level: board.get(0)!.getLevel(),
    };

    fireTrigger(Trigger.summoned, ctx);

    expect(board.get(1)?.getData()).toMatchObject({
      attack: 7,
      health: 3,
      tempAttack: 0,
      tempHealth: 0,
    })
  });

  it.each([
    { level: 1, ability: "+3/+1", expected: { attack: 4, health: 2 } },
    { level: 2, ability: "+6/+2", expected: { attack: 7, health: 3 } },
    { level: 3, ability: "+9/+3", expected: { attack: 10, health: 4 } },
  ])(
    "gives the summoned friend $ability at level $level",
    ({ level, expected }) => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Cricket", health: 1 }),
          pet({ type: "Turkey", attack: 3, health: 4, level }),
        ],
        [pet({ health: 10 })]
      );

      expect(steps[1].attackerTeam[0]).toMatchObject(expected);
    }
  );

});
