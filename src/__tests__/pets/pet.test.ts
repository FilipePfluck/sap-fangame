import { describe, expect, it } from "vitest";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  TransformPreserve,
} from "@/lib/pets/ability";
import {
  getTooltip,
  transformPet,

} from "@/lib/pets/pet";
import { AdultFlounder } from "@/lib/pets/SAPOther/adult-flounder";
import { HoneyPerk } from "@/lib/perks/tier 1/honey";
import { pet, staticPet } from "@/__tests__/helpers";
import {
  AbilityRelation,
  type PetData,
  type StaticPet,
  Trigger,
} from "@/lib/types";

describe("pet ability data", () => {
  it("PetTooltip includes only JSON-parseable data", () => {
    staticPet("Test Pet", {
      trigger: Trigger.pet_buy,
      relation: AbilityRelation.SELF,
      fn: (ctx) => GET_EMPTY_ABILITY_RESPONSE(ctx.self),
    });
    const pet: StaticPet = {
      name: "Test Pet",
      sprite: "/test.webp",
      tier: 1,
      baseAttack: 1,
      baseHealth: 1,
      isToken: false,
      abilities: createAbilityMap({
        trigger: Trigger.pet_buy,
        relation: AbilityRelation.SELF,
        fn: (ctx) => GET_EMPTY_ABILITY_RESPONSE(ctx.self),
      }),
      description: (level) => `Ability at level ${level}.`,
    };

    const data = getTooltip(pet, 2);

    expect(data).toMatchObject({
      name: "Test Pet",
      abilities: [{ trigger: Trigger.pet_buy }],
      description: "Ability at level 2.",
    });
    expect(JSON.parse(JSON.stringify(data))).toEqual(data);
    expect(data.abilities[0]).not.toHaveProperty("fn");
  });
});

describe("transformPet", () => {
  function transform(preserve?: Map<TransformPreserve, boolean>): PetData {
    const transformed = pet({
      type: "Flounder",
      attack: 5,
      health: 6,
      perk: HoneyPerk,
      level: 2,
      xp: 3,
    });
    transformPet(transformed, AdultFlounder, [], preserve);
    return transformed;
  }

  it("keeps stats, perk, level and experience by default", () => {
    expect(transform()).toMatchObject({
      type: "Adult Flounder",
      attack: 5,
      health: 6,
      perk: HoneyPerk,
      level: 2,
      xp: 3,
    });
  });

  it("gives the new pet's base stats when stats aren't preserved", () => {
    expect(
      transform(new Map([[TransformPreserve.stats, false]]))
    ).toMatchObject({ attack: 2, health: 4 });
  });

  it("gives the new pet's innate perk when the perk isn't preserved", () => {
    expect(
      transform(new Map([[TransformPreserve.perk, false]])).perk
    ).toBeNull();
  });

  it("resets to level 1 with no experience when the level isn't preserved", () => {
    expect(
      transform(new Map([[TransformPreserve.level, false]]))
    ).toMatchObject({ level: 1, xp: 0 });
  });

  it("removes progress beyond its level when experience isn't preserved", () => {
    expect(
      transform(new Map([[TransformPreserve.experience, false]]))
    ).toMatchObject({ level: 2, xp: 2 });
  });
});
