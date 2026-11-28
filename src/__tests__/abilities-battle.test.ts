import { describe, expect, it } from "vitest";
import { simulateBattle } from "@/lib/game/battle";
import { PET_REGISTRY } from "@/lib/pets";
import { PetData, Trigger, } from "@/lib/types";
import { grantExperience } from "@/lib/game/merge";
import { removeHealth, removePercentageHealth, } from "@/lib/utils/combat";
import { ChiliPerk } from "@/lib/perks/tier 5/chili";
import { GarlicPerk } from "@/lib/perks/tier 3/garlic";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { MeatBonePerk } from "@/lib/perks/tier 2/meat-bone";
import { MushroomPerk } from "@/lib/perks/tier 6/mushroom";
import { SteakPerk } from "@/lib/perks/tier 6/steak";
import { pet, registryWith, staticPet } from "./helpers";
import { Board } from "@/lib/game/board";


describe("Pet Abilities", () => {
  describe("Ability-granted experience", () => {
    it("still grants stats at max XP without exceeding the cap", () => {
      const experienceGiver = staticPet("Experience Giver", {
        trigger: Trigger.start_of_battle,
        fn: (ctx) => {
          const target = ctx.team[1];
          if (target) grantExperience(target, 1);
        },
      });
      const { steps } = simulateBattle(
        [pet({ type: "Experience Giver", attack: 1, health: 50 }), pet({ type: "Sloth", attack: 2, health: 2, level: 3 })],
        [pet({ type: "Sloth", attack: 1, health: 50 })],
        registryWith(experienceGiver)
      );

      expect(steps[1].attackerTeam[1]).toMatchObject({
        attack: 3,
        health: 3,
        xp: 5,
        level: 3,
      });
    });
  });

  describe("Abilities cannot target pending faints", () => {
    it("does not run a pending-faint Dog's friend-summoned ability", () => {
      const summoner = staticPet("Summoner", {
        trigger: Trigger.start_of_battle,
        fn: (ctx) =>
          new BattleActions(ctx).summon(
            pet({ type: "Sloth", attack: 1, health: 1 }),
            ctx.sourceIndex
          ),
      });
      const { steps } = simulateBattle(
        [
          pet({ type: summoner.name, attack: 1, health: 50 }),
          pet({ type: "Dog", attack: 3, health: 0 }),
        ],
        [pet({ type: "Sloth", attack: 1, health: 100 })],
        registryWith(summoner)
      );

      expect(
        steps[1].attackerTeam.some((friend) => friend.type === "Dog")
      ).toBe(false);
    });

    it("Mosquito only selects enemies with health remaining", () => {
      const deadEnemy = pet({ type: "Sloth", attack: 1, health: 0 });
      const livingEnemy = pet({ type: "Sloth", attack: 1, health: 10 });
      const mosquito = pet({ type: "Mosquito", attack: 2, health: 2 });
      const ability = PET_REGISTRY.Mosquito.abilities.get(
        Trigger.start_of_battle
      );
      if (!ability || ability.trigger !== Trigger.start_of_battle)
        throw new Error("Expected Mosquito start-of-battle ability");


      expect(deadEnemy.health).toBe(0);
      expect(livingEnemy.health).toBe(9);
    });

    it("Elephant skips a pending faint and targets the nearest living friend behind", () => {
      const elephant = pet({ type: "Elephant", attack: 3, health: 7 });
      const deadFriend = pet({ type: "Sloth", attack: 1, health: 0 });
      const livingFriend = pet({ type: "Sloth", attack: 1, health: 10 });
      const team = [elephant, deadFriend, livingFriend];
      const ability = PET_REGISTRY.Elephant.abilities.get(Trigger.after_attack);
      if (!ability || ability.trigger !== Trigger.after_attack)
        throw new Error("Expected Elephant after-attack ability");


      expect(deadFriend.health).toBe(0);
      expect(livingFriend.health).toBe(9);
    });
  });

  describe("Health removal", () => {
    it("removes a flat amount, ignoring defensive perks", () => {
      const target = pet({
        type: "Sloth",
        attack: 1,
        health: 10,
        perk: MelonPerk,
      });

      expect(removeHealth(target, 3)).toBe(3);
      expect(target.health).toBe(7);
      expect(target.perk).toMatchObject({ name: "Melon", usesRemaining: 1 });
    });

    it("removes a percentage of current health, rounded up", () => {
      const target = pet({ type: "Sloth", attack: 1, health: 10 });

      expect(removePercentageHealth(target, 0.33)).toBe(4);
      expect(target.health).toBe(6);
    });

    it.each([
      {
        name: "flat",
        remove: (target: PetData) => removeHealth(target, 99),
      },
      {
        name: "percentage",
        remove: (target: PetData) => removePercentageHealth(target, 1),
      },
    ])("leaves at least 1 health on $name removal", ({ remove }) => {
      const target = pet({ type: "Sloth", attack: 1, health: 10 });

      expect(remove(target)).toBe(9);
      expect(target.health).toBe(1);
    });
  });
})

describe("Engine Behavior", () => {
  // TODO - Implement test to ensure randomness between same trigger and attack
  it("Start of Battle resolves by attack, not board position", () => {
    const frontDodo = pet({ type: "Dodo", attack: 1, level: 2 });
    const middleDodo = pet({ type: "Dodo", attack: 12, level: 2 });
    const backDodo = pet({ type: "Dodo", attack: 8, level: 2 });
    const { steps } = simulateBattle(
      [pet({ type: "Sloth", attack: 0 }), frontDodo, middleDodo, backDodo],
      [pet({ type: "Sloth", attack: 0 })]
    );

    // Activation order should be INDEPENDENT of board order
    // Expected order:  middleDodo > backDodo > frontDodo
    // Order can be confirmed by Dodo attack scaling to give more or less based on activation order

    console.log(new Board(steps[1].attackerTeam).toString());
    expect(steps[1].attackerTeam[0]).toMatchObject({ attack: 13 });
    expect(steps[1].attackerTeam[1]).toMatchObject({ attack: 13 });
    expect(steps[1].attackerTeam[2]).toMatchObject({ attack: 20 });
    expect(steps[1].attackerTeam[3]).toMatchObject({ attack: 8 });
  });

  it("Start of Battle dynamically updates based on attack order", () => {
    const frontDodo = pet({ type: "Dodo", attack: 8, level: 2 });
    const middleDodo = pet({ type: "Dodo", attack: 4, level: 2 });
    const backDodo = pet({ type: "Dodo", attack: 12, level: 2 });

    const { steps } = simulateBattle(
      [pet({ type: "Sloth", attack: 0 }), frontDodo, middleDodo, backDodo],
      [pet({ type: "Sloth", attack: 0 })]
    );

    // Initial expected trigger order:
    // -> backDodo (12 attack)
    // -> frontDodo (8 attack)
    // -> middleDodo (4 attack)

    // However, it should be updated after the backDodo fires to:
    // Updated expected trigger order:
    // -> middleDodo (16 attack)
    // -> frontDodo (8 attack)

    expect(steps[1].attackerTeam[0]).toMatchObject({ attack: 24 });
    expect(steps[1].attackerTeam[1]).toMatchObject({ attack: 24 });
    expect(steps[1].attackerTeam[2]).toMatchObject({ attack: 16 });
    expect(steps[1].attackerTeam[3]).toMatchObject({ attack: 12 });
  });

  it("Faint ability fires even when pet dies during the Start of Battle phase", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Sloth", attack: 1, health: 5 }), pet({ type: "Badger", attack: 6, health: 1 })],
      [pet({ type: "Dolphin", attack: 4, health: 3 })],
      PET_REGISTRY
    );
    // Dolphin's start-of-battle hit (4 dmg) kills the low-health Badger
    // before combat begins. Badger's faint ability must still fire, dealing
    // 3 dmg (50% of 6) to the Sloth ahead of it: 5 - 3 = 2.
    expect(steps[1].description).toContain("Sloth (1/2)");
  });

  describe("Pending faints", () => {
    it("fires Start of Battle after its pet faints", () => {
      const { result } = simulateBattle(
        [pet({ type: "Dolphin", attack: 2 })],
        [pet({ type: "Mosquito" })],
      );

      expect(result).toBe("DRAW");
    });

    it("fires after attack for other pets when attacking friend faints", () => {
      const { steps } = simulateBattle(
        [pet(), pet({ type: "Kangaroo", attack: 1, health: 1 })],
        [pet()],
      );

      expect(steps[1].attackerTeam[0]).toMatchObject({ type: "Kangaroo", attack: 2, health: 2 });
    });

    it("fires Knock out when its pet faints in the same hit", () => {
      const { steps } = simulateBattle(
        [pet({ type: "Rhino", attack: 6, health: 1 })],
        [
          pet({ type: "Sloth", attack: 1, health: 1 }),
          pet({ type: "Sloth", attack: 1, health: 50 }),
        ],
        PET_REGISTRY
      );

      expect(steps[1].attackerTeam).toHaveLength(0);
      expect(steps[1].defenderTeam[0].health).toBe(42);
    });
  });

  it("skips pets with the same perk", () => {
    const { steps } = simulateBattle(
      [pet({ type: "Turtle" }), pet({ perk: MelonPerk }), pet()],
      [pet()]
    );

    expect(steps[1].attackerTeam[0].perk?.name).toBe("Melon");
    expect(steps[1].attackerTeam[1].perk?.name).toBe("Melon");
  });

  describe("Hurt trigger", () => {
    it("fires from ability damage", () => {
      const { steps } = simulateBattle(
        [pet({ type: "Mosquito", level: 2 })],
        [pet({ type: "Camel" }), pet({ health: 2 })]
      );

      expect(steps[1].defenderTeam[0]).toMatchObject({
        attack: 2,
        health: 2,
      });
    });
  });

  describe("Friend ahead faints trigger", () => {
    it("fires after the fainted pet's Faint ability", () => {
      const order: string[] = [];
      const fainter = staticPet("Fainter", { trigger: Trigger.faint, fn: () => order.push("Faint") });
      const listener = staticPet("Listener", {
        trigger: Trigger.friend_ahead_faints,
        fn: () => order.push("Friend ahead faints"),
      });

      simulateBattle(
        [pet({ type: "Fainter", attack: 1, health: 1 }), pet({ type: "Listener", attack: 1, health: 10 })],
        [pet({ type: "Sloth", attack: 1, health: 100 })],
        registryWith(fainter, listener)
      );

      expect(order).toEqual(["Faint", "Friend ahead faints"]);
    });

    it("fires before the fainted pet is removed", () => {
      const aheadTypes: string[] = [];
      const listener = staticPet("Listener", {
        trigger: Trigger.friend_ahead_faints,
        fn: (ctx) => aheadTypes.push(ctx.team[ctx.sourceIndex - 1].type),
      });

      simulateBattle(
        [pet({ type: "Ant", attack: 1, health: 1 }), pet({ type: "Listener", attack: 1, health: 10 })],
        [pet({ type: "Sloth", attack: 1, health: 100 })],
        registryWith(listener)
      );

      expect(aheadTypes).toEqual(["Ant"]);
    });
  });

  describe("Friend ahead attacks trigger", () => {
    it("fires with priority for higher attack pets", () => {
      const order: string[] = [];
      const listener = (name: string) =>
        staticPet(name, {
          trigger: Trigger.friend_ahead_attacks,
          fn: (ctx) => order.push(ctx.source.type),
        });
      const registry = registryWith(listener("Low"), listener("High"));

      simulateBattle(
        [pet({ type: "Sloth", attack: 1, health: 50 }), pet({ type: "Low", attack: 1, health: 50 })],
        [pet({ type: "Sloth", attack: 1, health: 50 }), pet({ type: "High", attack: 9, health: 50 })],
        registry
      );

      expect(order.slice(0, 2)).toEqual(["High", "Low"]);
    });

    it("resolves after After attack and before Hurt", () => {
      const order: string[] = [];
      const listener = (
        name: string,
        trigger: Trigger.after_attack | Trigger.friend_ahead_attacks | Trigger.hurt
      ) => staticPet(name, { trigger, fn: () => order.push(name) });
      const registry = registryWith(
        listener("After", Trigger.after_attack),
        listener("Ahead", Trigger.friend_ahead_attacks),
        listener("Hurt", Trigger.hurt)
      );

      simulateBattle(
        [pet({ type: "After", attack: 1, health: 10 }), pet({ type: "Ahead", attack: 1, health: 10 })],
        [pet({ type: "Hurt", attack: 1, health: 10 })],
        registry
      );

      expect(order.slice(0, 3)).toEqual(["After", "Ahead", "Hurt"]);
    });
  });
});
