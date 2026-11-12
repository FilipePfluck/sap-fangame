import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { makeBoard, makeShop, pet } from "@/__tests__/helpers";
import { fireBoardShopAbility } from "@/lib/game/shop-ability";
import { Trigger } from "@/lib/types";

describe("Giraffe", () => {
  it.each([
    { level: 1, expected: [pet(), pet(), pet({ attack: 2, health: 2 })] },
    {
      level: 2,
      expected: [
        pet(),
        pet({ attack: 2, health: 2 }),
        pet({ attack: 2, health: 2 }),
      ],
    },
    {
      level: 3,
      expected: [
        pet({ attack: 2, health: 2 }),
        pet({ attack: 2, health: 2 }),
        pet({ attack: 2, health: 2 }),
      ],
    },
  ])(
    "gives the nearest $level friend(s) ahead +1/+1 at level $level",
    ({ level, expected }) => {
      const board = makeBoard([pet(), pet(), pet(), pet({ type: "Giraffe", level })]);
      const { board: result } = fireBoardShopAbility(
        Trigger.start_of_turn,
        board,
        makeShop(),
        PET_REGISTRY
      );

      expect(result[0]).toMatchObject(expected[0]);
      expect(result[1]).toMatchObject(expected[1]);
      expect(result[2]).toMatchObject(expected[2]);
    }
  );

  it("does not buff a friend behind", () => {
    const board = makeBoard([pet({ type: "Giraffe" }), pet()]);
    const { board: result } = fireBoardShopAbility(
      Trigger.start_of_turn,
      board,
      makeShop(),
      PET_REGISTRY
    );

    expect(result[1]).toMatchObject({ attack: 1, health: 1 });
  });
});
