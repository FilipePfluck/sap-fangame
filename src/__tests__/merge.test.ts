import { describe, it, expect } from "vitest";
import { mergePets, mergeError } from "@/lib/game/merge";
import { createPet, PetInstance } from "@/lib/game/pet";
import { PET_REGISTRY } from "@/lib/pets";
import type { PetData } from "@/lib/types";
import { computeLevel } from "@/lib/game/board";
import { pet, petInstance } from "@/__tests__/helpers";

const sloth = (xp: number): PetData => ({
  type: "Sloth",
  attack: 1,
  health: 1,
  perk: null,
  xp,
  level: computeLevel(xp),
});

describe("computeLevel", () => {
  it("returns 1 for xp below 2", () => {
    expect(computeLevel(0)).toBe(1);
    expect(computeLevel(1)).toBe(1);
  });
  it("returns 2 for xp 2–4", () => {
    expect(computeLevel(2)).toBe(2);
    expect(computeLevel(4)).toBe(2);
  });
  it("returns 3 for xp 5 and above", () => {
    expect(computeLevel(5)).toBe(3);
    expect(computeLevel(6)).toBe(3);
  });
  it("creates new pets with 0 XP", () => {
    expect(createPet(PET_REGISTRY.Sloth).xp).toBe(0);
  });
});

describe("mergePets", () => {
  it("adds one XP when merging two fresh pets", () => {
    const result = PetInstance.fromMerge(petInstance({ xp: 0 }), petInstance({ xp: 0 }));
    expect(result.getXp()).toBe(1);
    expect(result.getLevel()).toBe(1);
  });

  it("accumulates xp correctly after a second merge", () => {
    const afterFirstMerge = PetInstance.fromMerge(
      petInstance({ xp: 0 }),
      petInstance({ xp: 0 })
    );
    expect(afterFirstMerge.getXp()).toBe(1);
    expect(afterFirstMerge.getLevel()).toBe(1);

    const afterSecondMerge = PetInstance.fromMerge(
      afterFirstMerge,
      petInstance({ xp: 0 })
    );
    expect(afterSecondMerge.getXp()).toBe(2);
    expect(afterSecondMerge.getLevel()).toBe(2);
  });

  it("pet gains correct amount of xp regardless of order", () => {
    const resultOne = PetInstance.fromMerge(petInstance({ xp: 1 }), petInstance({ xp: 0 }));
    expect(resultOne.getXp()).toBe(2);
    expect(resultOne.getLevel()).toBe(2);

    const resultTwo = PetInstance.fromMerge(petInstance({ xp: 0 }), petInstance({ xp: 1 }));
    expect(resultTwo.getXp()).toBe(2);
    expect(resultTwo.getLevel()).toBe(2);
  });

  it("caps merged XP at 5", () => {
    expect(
      PetInstance.fromMerge(
        petInstance({ xp: 4 }),
        petInstance({ xp: 4 })
      ).getXp()
    ).toBe(5);
  });

  it("refuses to merge a pet at max XP", () => {
    expect(mergeError(sloth(5), sloth(0))).toBe("Pet has reached max experience");
    expect(mergeError(sloth(0), sloth(5))).toBe("Pet has reached max experience");
    expect(() => mergePets(sloth(5), sloth(0))).toThrow("Pet has reached max experience");
  });

  it("boosts attack and health by 1 over the max of both", () => {
    const a: PetData = { type: "Sloth", attack: 3, health: 2, perk: null, xp: 0, level: 1 };
    const b: PetData = { type: "Sloth", attack: 1, health: 4, perk: null, xp: 0, level: 1 };
    const result = mergePets(a, b);
    expect(result.attack).toBe(4); // max(3,1)+1
    expect(result.health).toBe(5); // max(2,4)+1
  });
});

describe("mergePets", () => {
  it("keeps temp attack on the merged pet so it is still removed next turn", () => {
    const buffed: PetData = { ...sloth(0), attack: 3, tempAttack: 2 };
    const merged = mergePets(buffed, sloth(0));
    expect(merged.attack).toBe(4);
    expect(merged.tempAttack).toBe(2);
  });

  it("adds no temp fields when neither pet had any", () => {
    const merged = mergePets(sloth(0), sloth(0));
    expect(merged.tempAttack).toBeUndefined();
    expect(merged.tempHealth).toBeUndefined();
  });
});
