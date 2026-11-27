import { describe, expect, it } from "vitest";
import { PetInstance } from "@/lib/pets/pet";
import { petInstance } from "@/__tests__/helpers";
import { Trigger } from "@/lib/types";
import { MAX_PET_EXPERIENCE } from "@/lib/rules";

describe("from Merge", () => {
  describe("mergePets", () => {
    it("adds one XP when merging two fresh pets", () => {
      const result = PetInstance.fromMerge(
        petInstance({ xp: 0 }),
        petInstance({ xp: 1 })
      );

      expect(result.getXp()).toBe(2);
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
      expect(() =>
        PetInstance.fromMerge(
          petInstance({ xp: 5 }),
          petInstance({ xp: 0 })
        ).getXp()
      ).toThrow("Pet has reached max experience");

      expect(() =>
        PetInstance.fromMerge(
          petInstance({ xp: 0 }),
          petInstance({ xp: 5 })
        ).getXp()
      ).toThrow("Pet has reached max experience");
    });

    it("has max attack and health of input pets, plus one", () => {
      const petA = petInstance({ health: 3 });
      const petB = petInstance({ attack: 2 });

      const result = PetInstance.fromMerge(petA, petB);
      expect(result.getStats()).toEqual([3, 4]);
    });

    it("has max temporary stats of input pets", () => {
      const petA = petInstance({ tempHealth: 3 });
      const petB = petInstance({ tempAttack: 2 });

      const result = PetInstance.fromMerge(petA, petB);
      expect(result.getTempStats()).toEqual([2, 3]);
    })
  });
});

describe("getLevel", () => {
  it.each([
    { xp: 0, expected: 1 },
    { xp: 1, expected: 1 },
    { xp: 2, expected: 2 },
    { xp: 3, expected: 2 },
    { xp: 4, expected: 2 },
    { xp: 5, expected: 3 },
  ])("returns $expected level at $xp xp", ({ xp, expected }) => {
    const pet = petInstance({ xp });

    expect(pet.getLevel()).toBe(expected);
  });
})

describe("addXP", () => {
  it("increases experience", () => {
    const pet = petInstance({ xp: 0 });
    pet.addXp(1);

    expect(pet.getXp()).toBe(1);
  });

  it("does not increase experience above cap", () => {
    const pet = petInstance({ xp: 3 });
    pet.addXp(3);

    expect(pet.getXp()).toBe(MAX_PET_EXPERIENCE);
  });

  it("adds +1/+1 per gained xp", () => {
    const pet = petInstance({ xp: 0 });
    pet.addXp(3);

    expect(pet.getStats()).toEqual([4, 4]);
  });

  it("gains stats regardless of if xp can be gained", () => {
    const pet = petInstance({ xp: 5 });
    pet.addXp(3);

    expect(pet.getStats()).toEqual([4, 4]);
    expect(pet.getXp()).toBe(MAX_PET_EXPERIENCE);
  });

  it("records level-up when reaching a new level", () => {
    const pet = petInstance({ xp: 1 });
    expect(pet.getLoggedEvents(Trigger.level_up)).toBe(0);

    pet.addXp(1);
    expect(pet.getLoggedEvents(Trigger.level_up)).toBe(1);
  });

  it("increments sell value on level-up", () => {
    const pet = petInstance({ xp: 0 });
    expect(pet.getSellValue()).toBe(1);

    pet.addXp(2);
    expect(pet.getSellValue()).toBe(2);
  });

  it("increments sell value twice on double level-up", () => {
    const pet = petInstance({ xp: 0 });
    expect(pet.getSellValue()).toBe(1);

    pet.addXp(5);
    expect(pet.getSellValue()).toBe(3);
  });
});