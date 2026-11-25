import { describe, expect, it } from "vitest";
import { LocatedPet } from "@/lib/game/locatedPet";
import { Board } from "@/lib/game/board";
import {
  AbilityContext,
  AbilityRelation,
  AbilityResponse,
  EMPTY_ABILITY_RESPONSE,
  Team,
  Trigger,
} from "@/lib/types";
import { pet, staticPet } from "@/__tests__/helpers";
import { PetInstance } from "@/lib/game/pet";

function createContext(relation: AbilityRelation) {
  const relativePet = new PetInstance(
    {},
    {
      type: staticPet("test", {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        fn(_ctx: AbilityContext): AbilityResponse {
          return EMPTY_ABILITY_RESPONSE;
        },
        relation,
        trigger: Trigger.pet_buy,
      }),
    }
  );
  const others = new PetInstance(pet());

  const board = Board.fromPetInstance([
    others.clone(),
    others.clone(),
    relativePet,
    others.clone(),
    others.clone(),
  ]);

  const enemyBoard = Board.fromPetInstance([
    others.clone(),
    others.clone(),
    others.clone(),
    others.clone(),
    others.clone(),
  ]);

  const activated = new LocatedPet(board.get(2)!, Team.PLAYER, 2);

  return {
    activated,
    sources: {
      self: [activated],
      enemy: [
        new LocatedPet(enemyBoard.get(0)!, Team.ENEMY, 0),
        new LocatedPet(enemyBoard.get(1)!, Team.ENEMY, 1),
        new LocatedPet(enemyBoard.get(3)!, Team.ENEMY, 3),
        new LocatedPet(enemyBoard.get(4)!, Team.ENEMY, 4),
      ],
      friendAhead: [new LocatedPet(enemyBoard.get(1)!, Team.PLAYER, 1)],
      behind: [new LocatedPet(enemyBoard.get(3)!, Team.PLAYER, 3)],
      farFriendlyAhead: [
        new LocatedPet(enemyBoard.get(0)!, Team.PLAYER, 0),
      ],
      farBehind: [
        new LocatedPet(enemyBoard.get(4)!, Team.PLAYER, 4),
      ],
      opposite: [new LocatedPet(enemyBoard.get(2)!, Team.ENEMY, 2)],
    }
  };
}

describe("AbilityRelation.SELF", () => {
  const { activated, sources } = createContext(AbilityRelation.SELF);

  it.each([
    {
      title: "is activated by self",
      sources: sources.self,
      expected: true,
    },
    {
      title: "is NOT activated by enemies",
      sources: sources.enemy,
      expected: false,
    },
    {
      title: "is NOT activated by friend directly ahead",
      sources: sources.friendAhead,
      expected: false,
    },
    {
      title: "is NOT activated by friend far ahead",
      sources: sources.farFriendlyAhead,
      expected: false,
    },
    {
      title: "is NOT activated by friend directly behind",
      sources: sources.behind,
      expected: false,
    },
    {
      title: "is NOT activated by friend far behind",
      sources: sources.farBehind,
      expected: false,
    },
    {
      title: "is NOT activated by opposite",
      sources: sources.opposite,
      expected: false,
    },
  ])("$title", ({ sources, expected }) => {
    for (const source of sources)
      expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
  });
});

describe("AbilityRelation.FRIENDLY", () => {
    const { activated, sources } = createContext(
      AbilityRelation.FRIENDLY,
    );

    it.each([
      {
        title: "is activated by self",
        sources: sources.self,
        expected: true,
      },
      {
        title: "is NOT activated by enemies",
        sources: sources.enemy,
        expected: false,
      },
      {
        title: "is activated by friend directly ahead",
        sources: sources.friendAhead,
        expected: true,
      },
      {
        title: "is activated by friend far ahead",
        sources: sources.farFriendlyAhead,
        expected: true,
      },
      {
        title: "is activated by friend directly behind",
        sources: sources.behind,
        expected: true,
      },
      {
        title: "is activated by friend far behind",
        sources: sources.farBehind,
        expected: true,
      },
      {
        title: "is NOT activated by opposite",
        sources: sources.opposite,
        expected: false,
      },
    ])("$title", ({ sources, expected }) => {
      for (const source of sources)
        expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
    });
  });

describe("AbilityRelation.FRIEND", () => {
  const { activated, sources } = createContext(AbilityRelation.FRIEND);

  it.each([
    {
      title: "is NOT activated by self",
      sources: sources.self,
      expected: false,
    },
    {
      title: "is NOT activated by enemies",
      sources: sources.enemy,
      expected: false,
    },
    {
      title: "is activated by friend directly ahead",
      sources: sources.friendAhead,
      expected: true,
    },
    {
      title: "is activated by friend far ahead",
      sources: sources.farFriendlyAhead,
      expected: true,
    },
    {
      title: "is activated by friend directly behind",
      sources: sources.behind,
      expected: true,
    },
    {
      title: "is activated by friend far behind",
      sources: sources.farBehind,
      expected: true,
    },
    {
      title: "is NOT activated by opposite",
      sources: sources.opposite,
      expected: false,
    },
  ])("$title", ({ sources, expected }) => {
    for (const source of sources)
      expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
  });
});

describe("AbilityRelation.FRIENDLY_AHEAD", () => {
    const { activated, sources } = createContext(AbilityRelation.FRIENDLY_AHEAD);

    it.each([
      {
        title: "is NOT activated by self",
        sources: sources.self,
        expected: false,
      },
      {
        title: "is NOT activated by enemies",
        sources: sources.enemy,
        expected: false,
      },
      {
        title: "is activated by friend directly ahead",
        sources: sources.friendAhead,
        expected: true,
      },
      {
        title: "is NOT activated by friend far ahead",
        sources: sources.farFriendlyAhead,
        expected: false,
      },
      {
        title: "is NOT activated by friend directly behind",
        sources: sources.behind,
        expected: false,
      },
      {
        title: "is NOT activated by friend far behind",
        sources: sources.farBehind,
        expected: false,
      },
      {
        title: "is NOT activated by opposite",
        sources: sources.opposite,
        expected: false,
      },
    ])("$title", ({ sources, expected }) => {
      for (const source of sources)
        expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
    });
  });

describe("AbilityRelation.BEHIND", () => {
  const { activated, sources } = createContext(AbilityRelation.BEHIND);

  it.each([
    {
      title: "is NOT activated by self",
      sources: sources.self,
      expected: false,
    },
    {
      title: "is NOT activated by enemies",
      sources: sources.enemy,
      expected: false,
    },
    {
      title: "is NOT activated by friend directly ahead",
      sources: sources.friendAhead,
      expected: false,
    },
    {
      title: "is NOT activated by friend far ahead",
      sources: sources.farFriendlyAhead,
      expected: false,
    },
    {
      title: "is activated by friend directly behind",
      sources: sources.behind,
      expected: true,
    },
    {
      title: "is NOT activated by friend far behind",
      sources: sources.farBehind,
      expected: false,
    },
    {
      title: "is NOT activated by opposite",
      sources: sources.opposite,
      expected: false,
    },
  ])("$title", ({ sources, expected }) => {
    for (const source of sources)
      expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
  });
});

describe("AbilityRelation.FRIENDLY_ADJACENT", () => {
  const { activated, sources } = createContext(AbilityRelation.FRIENDLY_ADJACENT);

  it.each([
    {
      title: "is NOT activated by self",
      sources: sources.self,
      expected: false,
    },
    {
      title: "is NOT activated by enemies",
      sources: sources.enemy,
      expected: false,
    },
    {
      title: "is activated by friend directly ahead",
      sources: sources.friendAhead,
      expected: true,
    },
    {
      title: "is NOT activated by friend far ahead",
      sources: sources.farFriendlyAhead,
      expected: false,
    },
    {
      title: "is activated by friend directly behind",
      sources: sources.behind,
      expected: true,
    },
    {
      title: "is NOT activated by friend far behind",
      sources: sources.farBehind,
      expected: false,
    },
    {
      title: "is NOT activated by friend far behind",
      sources: sources.farBehind,
      expected: false,
    },
    {
      title: "is NOT activated by opposite",
      sources: sources.opposite,
      expected: false,
    },
  ])("$title", ({ sources, expected }) => {
    for (const source of sources)
      expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
  });
});

describe("AbilityRelation.ENEMY", () => {
  const { activated, sources } = createContext(AbilityRelation.ENEMY);

  it.each([
    {
      title: "is NOT activated by self",
      sources: sources.self,
      expected: false,
    },
    {
      title: "is activated by enemies",
      sources: sources.enemy,
      expected: true,
    },
    {
      title: "is NOT activated by friend directly ahead",
      sources: sources.friendAhead,
      expected: false,
    },
    {
      title: "is NOT activated by friend far ahead",
      sources: sources.farFriendlyAhead,
      expected: false,
    },
    {
      title: "is NOT activated by friend directly behind",
      sources: sources.behind,
      expected: false,
    },
    {
      title: "is NOT activated by friend far behind",
      sources: sources.farBehind,
      expected: false,
    },
    {
      title: "is activated by opposite",
      sources: sources.opposite,
      expected: true,
    },
  ])("$title", ({ sources, expected }) => {
    for (const source of sources)
      expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
  });
});

describe("AbilityRelation.ANY_AHEAD", () => {
  const { activated, sources } = createContext(AbilityRelation.ANY_AHEAD);

  it.each([
    {
      title: "is NOT activated by self",
      sources: sources.self,
      expected: false,
    },
    {
      title: "is activated by enemies",
      sources: sources.enemy,
      expected: true,
    },
    {
      title: "is activated by friend directly ahead",
      sources: sources.friendAhead,
      expected: true,
    },
    {
      title: "is activated by friend far ahead",
      sources: sources.farFriendlyAhead,
      expected: true,
    },
    {
      title: "is NOT activated by friend directly behind",
      sources: sources.behind,
      expected: false,
    },
    {
      title: "is NOT activated by friend far behind",
      sources: sources.farBehind,
      expected: false,
    },
    {
      title: "is activated by opposite",
      sources: sources.opposite,
      expected: true,
    },
  ])("$title", ({ sources, expected }) => {
    for (const source of sources)
      expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
  });
});

describe("AbilityRelation.ANY_FRIENDLY_AHEAD", () => {
  const { activated, sources } = createContext(AbilityRelation.ANY_FRIENDLY_AHEAD);

  it.each([
    {
      title: "is NOT activated by self",
      sources: sources.self,
      expected: false,
    },
    {
      title: "is NOT activated by enemies",
      sources: sources.enemy,
      expected: false,
    },
    {
      title: "is activated by friend directly ahead",
      sources: sources.friendAhead,
      expected: true,
    },
    {
      title: "is activated by friend far ahead",
      sources: sources.farFriendlyAhead,
      expected: true,
    },
    {
      title: "is NOT activated by friend directly behind",
      sources: sources.behind,
      expected: false,
    },
    {
      title: "is NOT activated by friend far behind",
      sources: sources.farBehind,
      expected: false,
    },
    {
      title: "is NOT activated by opposite",
      sources: sources.opposite,
      expected: false,
    },
  ])("$title", ({ sources, expected }) => {
    for (const source of sources)
      expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
  });
});

describe("AbilityRelation.ANY_BEHIND", () => {
  const { activated, sources } = createContext(AbilityRelation.ANY_BEHIND);

  it.each([
    {
      title: "is NOT activated by self",
      sources: sources.self,
      expected: false,
    },
    {
      title: "is NOT activated by enemies",
      sources: sources.enemy,
      expected: false,
    },
    {
      title: "is NOT activated by friend directly ahead",
      sources: sources.friendAhead,
      expected: false,
    },
    {
      title: "is NOT activated by friend far ahead",
      sources: sources.farFriendlyAhead,
      expected: false,
    },
    {
      title: "is activated by friend directly behind",
      sources: sources.behind,
      expected: true,
    },
    {
      title: "is activated by friend far behind",
      sources: sources.farBehind,
      expected: true,
    },
    {
      title: "is NOT activated by opposite",
      sources: sources.opposite,
      expected: false,
    },
  ])("$title", ({ sources, expected }) => {
    for (const source of sources)
      expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
  });
});

describe("AbilityRelation.OPPOSITE", () => {
  const { activated, sources } = createContext(AbilityRelation.OPPOSITE);

  it.each([
    {
      title: "is NOT activated by self",
      sources: sources.self,
      expected: false,
    },
    {
      title: "is NOT activated by any enemies",
      sources: sources.enemy,
      expected: false,
    },
    {
      title: "is NOT activated by friend directly ahead",
      sources: sources.friendAhead,
      expected: false,
    },
    {
      title: "is NOT activated by friend far ahead",
      sources: sources.farFriendlyAhead,
      expected: false,
    },
    {
      title: "is NOT activated by friend directly behind",
      sources: sources.behind,
      expected: false,
    },
    {
      title: "is NOT activated by friend far behind",
      sources: sources.farBehind,
      expected: false,
    },
    {
      title: "is activated by opposite",
      sources: sources.opposite,
      expected: true,
    },
  ])("$title", ({ sources, expected }) => {
    for (const source of sources)
      expect(activated.isActivatedBy(Trigger.pet_buy, source)).toBe(expected);
  });
});

