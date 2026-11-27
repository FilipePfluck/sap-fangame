import { describe, expect, it } from "vitest";
import { PetInstance } from "@/lib/pets/pet";
import { petInstance } from "@/__tests__/helpers";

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
