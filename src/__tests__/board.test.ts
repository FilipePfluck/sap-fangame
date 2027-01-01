import { describe, it, expect } from "vitest";
import { Board } from "@/lib/board/board";
import { pet } from "@/__tests__/helpers";
import { PET_REGISTRY } from "@/lib/pets";
import { Trigger } from "@/lib/types";
import { PetInstance } from "@/lib/pets/pet";

describe("Board", () => {
  describe("get", () => {
    it("gets the pet at the given index", () => {
      const board = new Board([pet({ type: "Fish" })]);

      expect(board.get(0)?.getType()).toBe("Fish");
    });

    it("can return null", () => {
      const board = new Board([null, pet({ type: "Fish" })]);

      expect(board.get(0)).toBeNull();
    })
  });

  describe("getLiving", () => {
    it("skips pets considered fainted", () => {
      const board = new Board([pet()]);
      board.get(0)?.logEvent(Trigger.faint);

      expect(board.getLiving().length).toBe(0);
    });
  });

  describe("getOther", () => {
    it("gets all living pets besides the input", () => {
      const board = new Board([pet(), pet({ type: "Beaver" }), pet(), pet()]);

      expect(board.getOther(board.get(1)!).length).toBe(3)
    });

    it("skips pets considered fainted", () => {
      const board = new Board([pet(), pet({ type: "Beaver" })]);
      board.get(0)?.logEvent(Trigger.faint);

      expect(board.getOther(board.get(1)!).length).toBe(0);
    })
  });

  describe("getIndexOf", () => {
    it("returns the index of the provided pet", () => {
      const board = new Board([pet(), pet(), pet(), pet(), pet()]);

      for (let i = 0; i < 5; i++) {
        const pet = board.get(i) as PetInstance;
        expect(i).toEqual(board.getIndexOf(pet.getId()));
      }
    });
  });

  describe("back", () => {
    it("returns the back-most pet by default", () => {
      const board = new Board([pet({ type: "Ant" }), pet({ type: "Fish" })]);

      expect(board.back()[0].getType()).toEqual("Fish");
    });

    it("returns the back-most `count` pets in reverse order", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Pig" }),
      ]);

      expect(board.back(2).map((p) => p?.getType())).toEqual(["Pig", "Fish"]);
    });

    it("skips fainted pets", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish", health: 0 }),
      ]);

      expect(board.back()[0].getType()).toEqual("Ant");
    });

    it("skips null entries", () => {
      const board = new Board([pet({ type: "Ant" }), null, null]);

      expect(board.back()[0].getType()).toEqual("Ant");
    });

    it("returns every pet when there are fewer than `count`", () => {
      const board = new Board([pet({ type: "Ant" }), null, null]);

      expect(board.back()[0].getType()).toEqual("Ant");
    });
  });

  describe("front", () => {
    it("returns the front-most pet by default", () => {
      const board = new Board([pet({ type: "Ant" }), pet({ type: "Fish" })]);

      expect(board.front()[0].getType()).toEqual("Ant");
    });

    it("returns the front-most `count` pets in order", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Pig" }),
      ]);

      expect(board.front(2).map((p) => p?.getType())).toEqual(["Ant", "Fish"]);
    });

    it("skips fainted pets", () => {
      const board = new Board([
        pet({ type: "Fish", health: 0 }),
        pet({ type: "Ant" }),
      ]);

      expect(board.front()[0].getType()).toEqual("Ant");
    });

    it("skips null entries", () => {
      const board = new Board([null, null, pet({ type: "Ant" })]);

      expect(board.front()[0].getType()).toEqual("Ant");
    });

    it("returns every pet when there are fewer than `count`", () => {
      const board = new Board([pet({ type: "Ant" }), null, null]);

      expect(board.front(3).map((p) => p?.getType())).toEqual(["Ant"]);
    });
  });

  describe("ahead", () => {
    it("returns the pet immediately ahead", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);

      expect(board.ahead(2)[0]?.getType()).toBe("Fish");
    });

    it("skips null pets ahead", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        null,
        pet({ type: "Badger" }),
      ]);

      expect(board.ahead(2)[0]?.getType()).toBe("Ant");
    });

    it("skips fainted pets", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);
      board.get(1)?.logEvent(Trigger.faint);

      expect(board.ahead(2)[0]?.getType()).toBe("Ant");
    });

    it("returns empty array if no pet is ahead", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);

      expect(board.ahead(0)).toEqual([]);
    });
  });

  describe("behind", () => {
    it("returns the pet immediately behind", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);

      expect(board.behind(0)[0]?.getType()).toBe("Fish");
    });

    it("skips null pets behind", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        null,
        pet({ type: "Badger" }),
      ]);

      expect(board.behind(0)[0]?.getType()).toBe("Badger");
    });

    it("skips fainted pets", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);
      board.get(1)?.logEvent(Trigger.faint);

      expect(board.behind(0)[0]?.getType()).toBe("Badger");
    });

    it("returns empty array if no pet is behind", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);

      expect(board.behind(2)).toEqual([]);
    });
  });

  describe("allAhead", () => {
    it("returns all pets ahead in their current order", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
        pet({ type: "Elephant" }),
      ]);

      expect(board.allAhead(3).map((p) => p.getType())).toEqual([
        "Ant",
        "Fish",
        "Badger",
      ]);
    });

    it("skips null pets ahead", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        null,
        pet({ type: "Badger" }),
      ]);

      expect(board.allAhead(2)[0]?.getType()).toBe("Ant");
    });

    it("skips fainted pets", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);
      board.get(1)?.logEvent(Trigger.faint);

      expect(board.allAhead(2)[0]?.getType()).toEqual("Ant");
    });

    it("returns an empty array if no pets are ahead", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);

      expect(board.allAhead(0)).toEqual([]);
    });
  });

  describe("allBehind", () => {
    it("returns all pets behind in their current order", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
        pet({ type: "Elephant" }),
      ]);

      expect(board.allBehind(0).map((p) => p.getType())).toEqual([
        "Fish",
        "Badger",
        "Elephant",
      ]);
    });

    it("skips null pets behind", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        null,
        pet({ type: "Badger" }),
      ]);

      expect(board.allBehind(0)[0]?.getType()).toBe("Badger");
    });

    it("skips fainted pets", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);
      board.get(1)?.logEvent(Trigger.faint);

      expect(board.allBehind(0)[0].getType()).toEqual("Badger");
    });

    it("returns an empty array if no pets are behind", () => {
      const board = new Board([
        pet({ type: "Ant" }),
        pet({ type: "Fish" }),
        pet({ type: "Badger" }),
      ]);

      expect(board.allBehind(2)).toEqual([]);
    });
  });

  describe.todo("resolveSummonQueue", () => {
    it("summons new pets to the board", () => {});
    it("flings summons if there is insufficient space", () => {});
    it("fulfills summon request based on attack of the summoner", () => {});
    it("fires summoned event on successful summon", () => {});
    it("does not fire summoned event if skipsFriendSummoned = true");
    it("summons waitForSpace requests after other summons, regardless of attack order", () => {});
    it("refunds failed waitForSpace summons", () => {});
  });

  describe.todo("swap", () => {
    it("swaps the position of two pets", () => {});
    it("swaps the position of a pet and empty board space", () => {});
  });

  describe("canMergePet", () => {
    const { Ant } = PET_REGISTRY;

    it.each([
      { team: "a level 1 copy", pets: [null, pet({ type: "Duck" }), pet({ type: "Ant" })], expected: true },
      { team: "a level 2 copy", pets: [pet({ type: "Ant", level: 2 })], expected: true },
      { team: "only a level 3 copy", pets: [pet({ type: "Ant", level: 3 })], expected: false },
      { team: "a level 3 and a level 1 copy", pets: [pet({ type: "Ant", level: 3 }), pet({ type: "Ant" })], expected: true },
      { team: "no copy", pets: [null, pet({ type: "Duck" })], expected: false },
    ])("is $expected with $team on the board", ({ pets, expected }) => {
      expect(new Board(pets).canMergePet(Ant)).toBe(expected);
    });
  });

  describe.todo("buy", () => {});

  describe.todo("openSlot", () => {});
});
