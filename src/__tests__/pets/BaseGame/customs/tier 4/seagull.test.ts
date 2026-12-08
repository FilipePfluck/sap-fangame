import { describe, it, expect } from "vitest";
import { Trigger } from "@/lib/types";
import { pet } from "@/__tests__/helpers";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { Board } from "@/lib/board/board";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Seagull", () => {
  it.each([
    { level: 1, perks: ["Melon", undefined, undefined, undefined] },
    { level: 2, perks: ["Melon", "Melon", undefined, undefined] },
    { level: 3, perks: ["Melon", "Melon", "Melon", undefined] },
  ])(
    "gives Melon to only the first $level of four summoned friends at level $level",
    ({ level, perks }) => {
      const board = new Board([
        pet(),
        pet(),
        pet(),
        pet(),
        pet({ type: "Seagull", level, perk: MelonPerk }),
      ]);

      for (const pet of board.getLiving()) {
        pet.logEvent(Trigger.summoned);
        new EventHandler(board, {}).fireAllStoredTriggers();
      }

      expect(
        board
          .allAhead(4)
          .map((p) => (p.getPerk() ? p.getPerk()!.name : undefined))
      ).toEqual(perks);
    }
  );

  it("does not count a summoned friend that already has Melon", () => {
    const board = new Board([
      pet({ perk: MelonPerk }),
      pet({ type: "Seagull", perk: MelonPerk }),
    ]);

    board.get(0)?.logEvent(Trigger.summoned);
    new EventHandler(board, {}).fireAllStoredTriggers();

    expect(board.get(1)?.getAbilityActivation(Trigger.summoned)).toBe(0);
  });
});
