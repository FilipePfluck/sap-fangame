import { describe, expect, it } from "vitest";
import { pet } from "@/__tests__/helpers";
import { simulateBattle } from "@/lib/game/battle";
import { PET_REGISTRY } from "@/lib/pets";
import { PetData } from "@/lib/types";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";

describe("Honey", () => {
  it("summons a 1/1 Bee when a Honey-perked pet faints", () => {
    // Sloth with Honey 1/1 vs Sloth 2/2. Sloth takes 2 → faints. Honey triggers: Bee (1/1) appears.
    // Bee (1/1) vs Sloth (2/1). Sloth takes 1 → dies. Bee takes 2 → dies. DRAW.
    const honeySloth = pet({
      type: "Sloth",
      attack: 1,
      health: 1,
      perk: HoneyPerk,
    });
    const opponent = pet({ type: "Sloth", attack: 2, health: 2 });

    const { result, steps } = simulateBattle(
      [honeySloth],
      [opponent],
      PET_REGISTRY
    );
    // Bee (1/1) vs Sloth (2/1). They trade → DRAW.
    expect(result).toBe("DRAW");
    // After round 1, Bee should appear in attacker team
    const stepAfterRound1 = steps[1];
    expect(stepAfterRound1.attackerTeam[0].type).toBe("Bee");
  });

  it("flings Honey's Bee when Cricket's Zombie Cricket fills the last slot", () => {
    const { steps } = simulateBattle(
      [
        pet({ type: "Cricket", attack: 1, health: 1, perk: HoneyPerk }),
        pet({ type: "Sloth", attack: 1, health: 10 }),
        pet({ type: "Sloth", attack: 1, health: 10 }),
        pet({ type: "Sloth", attack: 1, health: 10 }),
        pet({ type: "Sloth", attack: 1, health: 10 }),
      ],
      [pet({ type: "Sloth", attack: 2, health: 10 })],
      PET_REGISTRY
    );

    expect(steps[1].attackerTeam).toHaveLength(5);
    expect(steps[1].attackerTeam[0].type).toBe("Zombie Cricket");
    expect(steps[1].attackerTeam.some((friend) => friend.type === "Bee")).toBe(
      false
    );
  });

  it("does not mutate input teams", () => {
    const honeySloth: PetData = pet({
      type: "Sloth",
      attack: 1,
      health: 1,
      perk: HoneyPerk,
    });
    const opponent = pet({ type: "Sloth", attack: 2, health: 2 });
    simulateBattle([honeySloth], [opponent], PET_REGISTRY);
    expect(honeySloth.health).toBe(1);
    expect(opponent.health).toBe(2);
  });
});
