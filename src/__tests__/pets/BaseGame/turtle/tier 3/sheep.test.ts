import { describe, it, expect } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { pet } from "@/__tests__/helpers";
import { getMinimumXpFor } from "@/lib/board/board";

describe("Sheep", () => {
  it.each([
    { level: 1, attack: 2, health: 2 },
    { level: 2, attack: 4, health: 4 },
    { level: 3, attack: 6, health: 6 },
  ])("summons two $attack/$health Rams at level $level", ({ level, attack, health }) => {
    const { steps } = simulateBattle([pet({ type: "Sheep", level })], [pet()]);

    const expected = {
      type: "Ram",
      attack,
      health,
      xp: getMinimumXpFor(level),
    };
    expect(steps[1].attackerTeam[0]).toMatchObject(expected);
    expect(steps[1].attackerTeam[1]).toMatchObject(expected);
  });

  it("flings the second Ram when the team has room for only one summon", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Sheep" }), pet(), pet(), pet(), pet()],
      [pet()]
    );

    expect(
      steps[1].attackerTeam.filter((friend) => friend.type === "Ram")
    ).toHaveLength(1);
    expect(steps[1].attackerTeam).toHaveLength(5);
  });
});
