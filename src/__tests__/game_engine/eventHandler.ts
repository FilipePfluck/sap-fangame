import { describe, expect, it } from "vitest";
import { Trigger } from "@/lib/types";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";
import { pet } from "../helpers";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { MelonPerk } from "@/lib/perks/tier 6/melon";


describe("EventHandler", () => {
  describe("Activating Trigger.faint", () => {
    it("activating faint ability, landing the summon in the same slot", () => {
      const cricket = pet({ type: "Cricket" });
      const board = new Board([cricket]);
      new EventHandler(board, {}).activateFor(Trigger.faint, [
        LocatedPet.fromIndex(board, 0),
      ]);

      expect(board.get(0)?.getType()).toBe("Zombie Cricket");
    });

    it("flings later summons when the Pill opens only one slot", () => {
      const cricket = pet({ type: "Cricket", perk: HoneyPerk });
      const board = new Board([cricket, pet(), pet(), pet(), pet()]);
      new EventHandler(board, {}).activateFor(Trigger.faint, [
        LocatedPet.fromIndex(board, 0),
      ]);

      expect(board.get(0)?.getType()).toBe("Zombie Cricket");
      expect(board.getLiving().some((pet) => pet?.getType() === "Bee")).toBe(
        false
      );
    });

    it.todo("creates an observable Fling event", () => {});

    it("flings the second Ram when Sheep faints in a full shop board", () => {
      const board = new Board([
        pet({ type: "Sheep" }),
        pet(),
        pet(),
        pet(),
        pet(),
      ]);
      new EventHandler(board, {}).activateFor(Trigger.faint, [
        LocatedPet.fromIndex(board, 0),
      ]);

      expect(
        board.getLiving().filter((pet) => pet?.getType() === "Ram")
      ).toHaveLength(1);
    });

    it("activates other friends dependent on faint", () => {
      const board = new Board([pet(), pet({ type: "Ox" })]);
      new EventHandler(board, {}).activateFor(Trigger.faint, [
        LocatedPet.fromIndex(board, 0),
      ]);

      expect(board.get(0)?.getData()).toMatchObject({
        attack: 2,
        health: 1,
        perk: MelonPerk,
      });
    });

    it("summons a Bee when a Honey pet is pilled", () => {
      const board = new Board([pet({ perk: HoneyPerk })]);
      new EventHandler(board, {}).activateFor(Trigger.faint, [
        LocatedPet.fromIndex(board, 0),
      ]);

      expect(board.get(0)?.getType()).toBe("Bee");
    });

    it("only removes a pet with no faint ability", () => {
      const board = new Board([pet()]);
      new EventHandler(board, {}).activateFor(Trigger.faint, [
        LocatedPet.fromIndex(board, 0),
      ]);

      expect(board.getLiving().length).toBe(0);
    });

    it("splashes compacted neighbors for a pet like Badger", () => {
      const board = new Board([
        pet({ health: 10 }),
        pet({ type: "Badger", attack: 6 }),
        pet({ health: 10 }),
      ]);
      new EventHandler(board, {}).activateFor(Trigger.faint, [
        LocatedPet.fromIndex(board, 1),
      ]);

      expect(board.get(0)?.getHealth()).toBe(7);
      expect(board.get(2)?.getHealth()).toBe(7);
    });
  });

  // Likely don't need anything here - was previously testing functionality better validated in Horse
  describe.todo("Activating Trigger.summoned", () => {});
});
