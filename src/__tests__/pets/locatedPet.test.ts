import { describe, expect, it } from "vitest";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { Board } from "@/lib/game/board";
import {
  AbilityContext,
  AbilityRelation,
  EMPTY_ABILITY_RESPONSE,
  Team,
  Trigger,
} from "@/lib/types";
import { pet, staticPet } from "@/__tests__/helpers";
import { PetInstance } from "@/lib/pets/pet";
import { AbilityResponse } from "@/lib/pets/ability";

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

  const enemyBoard = Board.fromPetInstance(
    [
      others.clone(),
      others.clone(),
      others.clone(),
      others.clone(),
      others.clone(),
    ],
    Team.ENEMY
  );

  const activated = LocatedPet.fromIndex(board, 2);

  return {
    activated,
    sources: {
      self: [activated],
      enemy: [
        LocatedPet.fromIndex(enemyBoard, 0),
        LocatedPet.fromIndex(enemyBoard, 1),
        LocatedPet.fromIndex(enemyBoard, 3),
        LocatedPet.fromIndex(enemyBoard, 4),
      ],
      friendAhead: [LocatedPet.fromIndex(board, 1)],
      behind: [LocatedPet.fromIndex(board, 3)],
      farFriendlyAhead: [LocatedPet.fromIndex(board, 0)],
      farBehind: [LocatedPet.fromIndex(board, 4)],
      opposite: [LocatedPet.fromIndex(enemyBoard, 2)],
    },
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

