import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";

describe("Honey", () => {
  it("summons a 1/1 Bee when a Honey pet faints", () => {
    const { steps } = simulateBattle([pet({ perk: HoneyPerk })], [pet()]);

    expect(steps[1].attackerTeam[0]).toMatchObject({
      type: "Bee",
      attack: 1,
      health: 1,
    });
    expect(steps[1].attackerTeam.length).toBe(1);
  });

  it("does not summon for enemy", () => {
    const { steps } = simulateBattle([pet({ perk: HoneyPerk })], [pet()]);

    expect(steps[1].defenderTeam.some((p) => p.type == "Bee")).toBe(false);
  });


  it("flings Honey's Bee when Cricket's Zombie Cricket fills the last slot", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Cricket", perk: HoneyPerk }),
        pet({ type: "Sloth" }),
        pet({ type: "Sloth" }),
        pet({ type: "Sloth" }),
        pet({ type: "Sloth" }),
      ],
      [pet({ type: "Sloth", health: 10 })]
    );

    expect(steps[1].attackerTeam).toHaveLength(5);
    expect(steps[1].attackerTeam[0].type).toBe("Zombie Cricket");
    expect(steps[1].attackerTeam.some((friend) => friend.type === "Bee")).toBe(
      false
    );
  });
});
