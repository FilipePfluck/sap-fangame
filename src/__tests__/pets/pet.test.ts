import { describe, expect, it } from "vitest";
import { createAbilityMap } from "@/lib/pets/ability";
import { getTooltip } from "@/lib/pets/pet";
import { staticPet } from "@/__tests__/helpers";
import { AbilityRelation, type StaticPet, Trigger } from "@/lib/types";

describe("pet ability data", () => {
  it("PetTooltip includes only JSON-parseable data", () => {
    staticPet("Test Pet", {
      trigger: Trigger.pet_buy,
      relation: AbilityRelation.SELF,
      fn: (_ctx) => [],
    });
    const pet: StaticPet = {
      superTags: 0,
      tags: [],
      name: "Test Pet",
      id: 0,
      sprite: "/test.webp",
      tier: 1,
      baseAttack: 1,
      baseHealth: 1,
      isToken: false,
      abilities: createAbilityMap({
        trigger: Trigger.pet_buy,
        relation: AbilityRelation.SELF,
        fn: (_ctx) => [],
      }),
      description: (level) => `Ability at level ${level}.`,
    };

    const data = getTooltip(pet, 2);

    expect(data).toMatchObject({
      name: "Test Pet",
      id: 0,
      abilities: [{ trigger: Trigger.pet_buy }],
      description: "Ability at level 2.",
    });
    expect(JSON.parse(JSON.stringify(data))).toEqual(data);
    expect(data.abilities[0]).not.toHaveProperty("fn");
  });
});

