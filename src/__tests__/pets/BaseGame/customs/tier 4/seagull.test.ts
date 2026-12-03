import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { Trigger } from "@/lib/types";
import { simulateBattle } from "@/lib/game/battle";
import { makeShop, pet } from "@/__tests__/helpers";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { Board } from "@/lib/game/board";
import { EventHandler } from "@/lib/game/eventHandler";

describe("Seagull", () => {
  // TODO - Likely something weird happening due to mutations, the event is firing but the pets don't return from the EventHandler with perks
  // ProcessChange confirmed to give them a perk, so it's not returning with a perk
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
    const slothWithMelon = pet({ perk: MelonPerk });
    const board = summonSloths(1, [slothWithMelon, pet()]);

    expect(slothPerks(board)).toEqual(["Melon", "Melon"]);
  });

  it("gives Melon again after the next start of turn", () => {
    const board = summonSloths(1, [pet(), pet()]);
    expect(slothPerks(board)).toEqual(["Melon", undefined]);

    const { board: nextTurn } = fireBoardShopAbility(
      Trigger.start_of_turn,
      board,
      makeShop(),
      PET_REGISTRY
    );
    const result = fireShopFriendSummoned(nextTurn, 2, PET_REGISTRY);

    expect(slothPerks(result)).toEqual(["Melon", "Melon"]);
  });

  it("shares its shop use limit with battle summons", () => {
    const seagull = pet({
      type: "Seagull",
      perk: MelonPerk,
    });
    const team = fireShopFriendSummoned(
      [pet({ type: "Cricket" }), seagull, pet()],
      2,
      PET_REGISTRY
    );

    expect(seagull.triggerCountsThisTurn).toEqual({
      [Trigger.friend_summoned]: 1,
    });

    const { steps } = simulateBattle(team, [pet()], PET_REGISTRY);

    expect(steps[1].attackerTeam[0].type).toBe("Zombie Cricket");
    expect(steps[1].attackerTeam[0].perk).toBeNull();
  });
});
