import { describe, expect, it } from "vitest";
import { Battle, simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { Board } from "@/lib/board/board";
import { Team } from "@/lib/types";

// TODO - Tests are failing because Badger is receiving the incorrect team (ctx.team = enemyTeam and ctx.enemyTeam = team)
describe("Badger", () => {
  it.each([
    { level: 1, ability: "50%", allyHealth: 3 },
    { level: 2, ability: "100%", allyHealth: 6 },
    { level: 3, ability: "150%", allyHealth: 9 },
  ])(
    "deals $ability of attack as damage to adjacent friends ahead and behind on faint at level $level",
    ({ level, allyHealth }) => {
      const team = new Board([
        pet({ health: allyHealth }),
        pet({ type: "Badger", attack: 6, level }),
        pet({ health: allyHealth }),
        pet({ health: 2 }),
      ]);
      const enemy = new Board(
        [pet({ type: "Dolphin", attack: 2 })],
        Team.ENEMY
      );
      const { result } = new Battle(team, enemy);

      expect(result.result).toBe("DRAW");
    }
  );

  it("hits the front enemy when it is at the front of its team", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Badger", attack: 6 })],
      [pet(), pet({ health: 10 })]
    );

    expect(steps[1].defenderTeam[0].health).toBe(7);
  });

  it("skips pending faints", () => {
    const team = new Board([
      pet({ health: 3 }),
      pet({ type: "Badger", attack: 6 }),
      pet({ health: 0 }),
      pet({ health: 3 }),
      pet(),
    ]);
    const enemy = new Board([pet({ type: "Dolphin" })], Team.ENEMY);
    const { result } = new Battle(team, enemy);

    expect(result.result).toBe("DRAW");
  });
});
