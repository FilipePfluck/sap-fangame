import { describe, it, expect } from "vitest";
import { PET_REGISTRY } from "@/lib/pets";
import { staticPet, makeShop, pet, registryWith } from "@/__tests__/helpers";
import { fireStartOfTurn } from "@/lib/game/shop-ability";
import { ApiBoard, EMPTY_ABILITY_RESPONSE, Trigger } from "@/lib/types";
import { simulateBattle } from "@/lib/game/battle";
import { applyFoodEffect } from "@/lib/game/food";
import { Apple, Cupcake, Pill } from "@/lib/foods";
import { BattleActions } from "@/lib/game/ability-actions";
import { MelonPerk } from "@/lib/perks/melon";
import { Board } from "@/lib/game/board";

describe("Rabbit", () => {
  it("gives the fed friend health, including when Rabbit eats", () => {
    const board = new Board([pet({ type: "Rabbit" }), pet({ type: "Ant" })]);
    applyFoodEffect(Apple, board, 1, PET_REGISTRY);
    applyFoodEffect(Apple, board, 0, PET_REGISTRY);

    expect(board.getByIndex(1)?.getHealth()).toBe(3);
    expect(board.getByIndex(0)?.getHealth()).toBe(3);
  });

  it("triggers at most three times per turn and resets at turn start", () => {
    let board = new Board([pet({ type: "Rabbit" }), pet({ type: "Ant" })]);
    for (let i = 0; i < 4; i++) {
      board = applyFoodEffect(Apple, board, 1, PET_REGISTRY);
    }
    expect(board.getByIndex(1)?.getHealth()).toBe(8);
    expect(
      board.getByIndex(0)?.getAbilityActivation(Trigger.friend_ate_food)
    ).toEqual(3);

    const reset = fireStartOfTurn(
      board,
      makeShop(),
    ).board;
    const fedAfterReset = applyFoodEffect(Apple, reset, 1, PET_REGISTRY);
    expect(fedAfterReset.getByIndex(1)?.getHealth()).toBe(10);
  });

  it("keeps its permanent health bonus when Cupcake expires", () => {
    const board = new Board([pet({ type: "Rabbit" }), pet({ type: "Ant" })]);
    const fed = applyFoodEffect(Cupcake, board, 1, PET_REGISTRY);
    const nextTurn = fireStartOfTurn(fed, makeShop()).board;

    expect(nextTurn.getByIndex(1)?.getStats()).toMatchObject([1, 2]);
  });

  it("does not trigger when skipsFriendAteFood = true", () => {
    const board = new Board([pet({ type: "Rabbit" }), pet(), pet()]);
    const result = applyFoodEffect(Pill, board, 1, PET_REGISTRY);

    expect(result.getByIndex(0)?.getHealth()).toBe(1);
    expect(result.getByIndex(0)?.getAbilityActivation(Trigger.friend_ate_food)).toBe(0);
    expect(result.getByIndex(1)).toBeNull();

    const fedFish = applyFoodEffect(Apple, result, 2, PET_REGISTRY);
    expect(fedFish.getByIndex(2)?.getHealth()).toBe(3);
  });

  it("does not trigger while it is a pending faint", () => {
    const board: ApiBoard = [pet({ type: "Rabbit", health: 0 }), pet()];
    const result = applyFoodEffect(Apple, board, 1, PET_REGISTRY);

    expect(result[1]?.health).toBe(2);
    expect(result[0]?.abilityActivationsThisTurn).toBeUndefined();
  });

  describe("in battle", () => {
    const tripleFeeder = staticPet("Triple Feeder", {
      trigger: Trigger.start_of_battle,
      fn: (ctx) => {
        const target = ctx.team[1];
        if (!target) return EMPTY_ABILITY_RESPONSE;
        for (let i = 0; i < 3; i++) new BattleActions(ctx).friendAteFood(target);

        return EMPTY_ABILITY_RESPONSE;
      },
    });

    it("has only the triggers left over from the shop", () => {
      const { steps } = simulateBattle(
        [
          pet({ type: "Triple Feeder" }),
          pet({
            type: "Rabbit",
            abilityActivationsThisTurn: { [Trigger.friend_ate_food]: 1 },
          }),
        ],
        [pet()],
        registryWith(tripleFeeder)
      );

      expect(steps[1].attackerTeam[0].health).toBe(3);
    });

    // TODO - Test does not check what it claims to.  It does not return to the shop + validate 0 triggers
    it.skip("does not carry battle triggers back to the shop", () => {
      const rabbit = pet({
        type: "Rabbit",
        abilityActivationsThisTurn: { [Trigger.friend_ate_food]: 1 },
      });
      simulateBattle(
        [pet({ type: "Triple Feeder" }), rabbit],
        [pet()],
        registryWith(tripleFeeder)
      );

      expect(rabbit.abilityActivationsThisTurn?.[Trigger.friend_ate_food]).toBe(1);
    });

    it("triggers when a battle ability gives a friend a perk", () => {
      const perkGiver = staticPet("Perk Giver", {
        trigger: Trigger.start_of_battle,
        fn: (ctx) => {
          const friend = ctx.team[1];
          if (!friend) return;
          friend.perk = MelonPerk;
          new BattleActions(ctx).friendAteFood(friend);
        },
      });
      const { steps } = simulateBattle(
        [
          pet({ type: "Perk Giver" }),
          pet({ type: "Rabbit" }),
        ],
        [pet()],
        registryWith(perkGiver)
      );

      expect(steps[1].attackerTeam[0].health).toBe(2);
      expect(steps[1].attackerTeam[0].perk).toEqual(MelonPerk);
    });
  })
});
