import { beforeEach, describe, expect, it } from "vitest";
import { PetInstance } from "@/lib/pets/pet";
import { makeShop, petInstance } from "@/__tests__/helpers";
import { AbilityContext, Trigger } from "@/lib/types";
import { MAX_PET_EXPERIENCE } from "@/lib/rules";
import { Board } from "@/lib/game/board";
import { fireEndOfTurn } from "@/lib/game/shop-ability";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { Ability } from "@/lib/pets/ability";
import { EventHandler } from "@/lib/game/event-handler";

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

describe("Stats", () => {
  it("does not allow stats to go above 50/50 by default", () => {
    const pet = petInstance({ attack: 100, health: 100 });

    expect(pet.getStats()).toEqual([50, 50]);
  });

  it("allows stats to go up to their set max value", () => {
    const pet = petInstance({ attack: 100, health: 100, maxHealth: 100 });

    expect(pet.getStats()).toEqual([50, 100]);
  });

  it("removes temporary attack before permanent when capped", () => {
    const pet = petInstance({ attack: 30, tempAttack: 20 });
    expect(pet.getAttack()).toEqual(50);

    pet.addAttack(10);
    expect(pet.getAttack()).toEqual(50);
    expect(pet.getTempStats()).toEqual([10, 0]);
  });

  it("removes temporary health before permanent when capped", () => {
    const pet = petInstance({ health: 30, tempHealth: 20 });
    expect(pet.getHealth()).toEqual(50);

    pet.addHealth(10);
    expect(pet.getHealth()).toEqual(50);
    expect(pet.getTempStats()).toEqual([0, 10]);
  });

  it("keeps temporary stats after end of turn", () => {
    const board = Board.fromPetInstance([
      petInstance({ attack: 20, tempAttack: 30, health: 30, tempHealth: 20 }),
    ]);
    fireEndOfTurn(board, makeShop(), "WIN");

    expect(board.get(0)?.getTempStats()).toEqual([30, 20]);
  });

  it("removes temporary stats at start of turn", () => {
    const board = Board.fromPetInstance([
      petInstance({ attack: 20, tempAttack: 30, health: 30, tempHealth: 20 }),
    ]);
    new EventHandler(board, {}).activateAllFor(Trigger.start_of_turn);

    expect(board.get(0)?.getTempStats()).toEqual([0, 0]);
  });
});

describe("Ability activation", () => {
  it("logs when an ability is activated", () => {
    const pet = petInstance({ type: "Dragon" });
    const boughtPet = petInstance({ type: "Beaver" });
    const board = Board.fromPetInstance([pet, boughtPet]);
    const ability = pet.getAbilities().get(Trigger.pet_buy) as Ability;
    expect(pet.getAbilityActivation(Trigger.pet_buy)).toBe(0);

    const ctx: AbilityContext = {
      level: pet.getLevel(),
      self: LocatedPet.fromIndex(board, 0),
      source: LocatedPet.fromIndex(board, 1),
      bought: { pet: boughtPet.getStatic() },
      team: board,
    };
    ability.fn(ctx);

    expect(pet.getAbilityActivation(Trigger.pet_buy)).toBe(1);
  });

  it("resets ability activations on start of turn", () => {
    const pet = petInstance({
      type: "Dragon",
      abilityActivationsThisTurn: { [Trigger.pet_buy]: 1 },
    });
    const board = Board.fromPetInstance([pet]);
    new EventHandler(board, {}).activateAllFor(Trigger.start_of_turn);

    expect(pet.getAbilityActivation(Trigger.pet_buy)).toBe(0);
  });

  it("returns true if the ability has activations remaining", () => {
    const pet = petInstance({
      type: "Dragon",
      abilityActivationsThisTurn: { [Trigger.pet_buy]: 0 },
    });

    expect(pet.logAndVerifyAbilityLimit(Trigger.pet_buy, 4)).toBe(true);
  });

  it("returns false if the ability does not have activations remaining", () => {
    const pet = petInstance({
      type: "Dragon",
      abilityActivationsThisTurn: { [Trigger.pet_buy]: 4 },
    });

    expect(pet.logAndVerifyAbilityLimit(Trigger.pet_buy, 4)).toBe(false);
  });
});

describe("Health removal", () => {
  let pet: PetInstance;

  beforeEach(() => pet = petInstance({ health: 10 }));

  describe("removeHealth()", () => {
    it("removes a flat amount", () => {
      pet.removeHealth(5);

      expect(pet.getHealth()).toBe(5);
    });

    it("leaves the pet with at least 1 HP", () => {
      pet.removeHealth(15);

      expect(pet.getHealth()).toBe(1);
    })

    it("returns the value actually removed", () => {
      const removed = pet.removeHealth(15);

      expect(removed).toBe(9);
    });

    it.todo("Removes temporary health before real health", () => {});

    it("ignores defensive perks", () => {
      pet.setPerk(MelonPerk);
      pet.removeHealth(5);

      expect(pet.getHealth()).toBe(5);
      expect(pet.getPerk()).toMatchObject(MelonPerk);
    });
  });

  describe("removePercentageHealth()", () => {
    it("removes a percentage of health", () => {
      pet.removePercentageHealth(0.5);

      expect(pet.getHealth()).toBe(5);
    });

    it("rounds up on health removed", () => {
      pet.removePercentageHealth(0.75);

      expect(pet.getHealth()).toBe(2);
    });

    it("leaves the pet with at least 1 HP", () => {
      pet.removePercentageHealth(1);

      expect(pet.getHealth()).toBe(1);
    });

    it("returns the value actually removed", () => {
      const removed = pet.removePercentageHealth(1);

      expect(removed).toBe(9);
    });

    it.todo("Removes temporary health before real health", () => {});

    it("ignores defensive perks", () => {
      pet.setPerk(MelonPerk);
      pet.removePercentageHealth(0.5);

      expect(pet.getHealth()).toBe(5);
      expect(pet.getPerk()).toMatchObject(MelonPerk);
    });
  });
});

describe.todo("Transform", () => {
  it("if TransformPreserve.XP is enabled, keeps XP", () => {});
  it("if TransformPreserve.XP is disabled, resets to nearest level", () => {});

  describe("if TransformPreserve.stats is enabled", () => {
    it("keeps stats", () => {});
    it("keeps temporary stats", () => {});
  });

  describe("if TransformPreserve.stats is disabled", () => {
    it("resets to new StaticPet's stats", () => {});
    it("removes temporary stats", () => {});
  });

  it("if TransformPreserve.perk is enabled, keeps perk", () => {})
  describe("if TransformPreserve.perk is disabled", () => {
    it("gains StaticPet's innate perk", () => {});
    it("loses perk if StaticPet has no innate perk", () => {});
  });

  it("if Transform.Preserve.level is enabled, keeps experience", () => {});
  it("if Transform.Preserve.level is disabled, resets to 0 experience", () => {});
});
