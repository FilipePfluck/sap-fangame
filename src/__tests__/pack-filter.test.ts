import { describe, it, expect } from "vitest";
import {
  ALL_PACK_SOURCES,
  NO_PACK_FILTER,
  PACK_SOURCE_NAMES,
  PackSource,
  filterPack,
  type PackFilter,
} from "@/app/packs/PackFilterBar/packFilter";
import { RESERVED_PACK_NAMES } from "@/lib/rules";
import { Tag } from "@/lib/types";
import { ALL_FOODS, TURTLE_PACK_FOODS } from "@/lib/foods";
import { ALL_PETS, TURTLE_PACK_PETS } from "@/lib/pets";

describe("pack sources", () => {
  it("reserves every pack filter's name", () => {
    expect(ALL_PACK_SOURCES.map((source) => PACK_SOURCE_NAMES[source]).filter((name) => !RESERVED_PACK_NAMES.includes(name))).toEqual([]);
  });
});

describe("filterPack", () => {
  const ENTRIES = [...ALL_PETS, ...ALL_FOODS];

  function filteredNames(changes: Partial<PackFilter>): Set<string> {
    return new Set(filterPack(ENTRIES, { ...NO_PACK_FILTER, ...changes }).map((entry) => entry.name));
  }

  it("keeps everything with no filter", () => {
    expect(filterPack(ENTRIES, NO_PACK_FILTER)).toEqual(ENTRIES);
  });

  it("finds a name, ignoring case", () => {
    expect(filteredNames({ query: "BlowFish" })).toEqual(new Set(["Blowfish"]));
  });

  it("finds ability text", () => {
    expect(filteredNames({ query: "hurt" })).toEqual(
      new Set(["Peacock", "Camel", "Blowfish", "Wolverine", "Gorilla", "Peanut"])
    );
  });

  it("finds Turtle's pets and foods with pack:turtle", () => {
    expect(filteredNames({ query: "pack:turtle" })).toEqual(
      new Set([...TURTLE_PACK_PETS, ...TURTLE_PACK_FOODS].map((entry) => entry.name))
    );
  });

  it("stacks a tier with a tag", () => {
    expect(filteredNames({ tiers: [2], tags: [Tag.Hurt] })).toEqual(new Set(["Hedgehog", "Peacock", "Rat"]));
  });

  it("stacks a tier with a query", () => {
    expect(filteredNames({ tiers: [3], query: "hurt" })).toEqual(new Set(["Camel"]));
  });

  it("finds pets with Super tags", () => {
    expect(filteredNames({ superTag: true })).toEqual(new Set(["Spider", "Parrot", "Cat", "Tiger"]));
  });

  it("keeps a pack's pets and foods", () => {
    expect(filteredNames({ packSources: [PackSource.Turtle] })).toEqual(
      new Set([...TURTLE_PACK_PETS, ...TURTLE_PACK_FOODS].map((entry) => entry.name))
    );
  });

  it("keeps entries from any selected pack", () => {
    expect(filterPack(ENTRIES, { ...NO_PACK_FILTER, packSources: [PackSource.Turtle, PackSource.Custom] })).toEqual(ENTRIES);
  });

  it("finds nothing in a pack with no pets yet", () => {
    expect(filteredNames({ packSources: [PackSource.Bee] })).toEqual(new Set());
  });

  it("finds nothing with pack: for a pack with no pets yet", () => {
    expect(filteredNames({ query: "pack:bee" })).toEqual(new Set());
  });

  it("keeps entries in any selected tier", () => {
    expect(filteredNames({ tiers: [2, 3], tags: [Tag.Hurt] })).toEqual(
      new Set(["Hedgehog", "Peacock", "Rat", "Camel", "Elephant", "Sarcastic Fringehead"])
    );
  });

  it("keeps pets with any selected tag, Super included", () => {
    expect(filteredNames({ tiers: [2], tags: [Tag.Hurt, Tag.Food], superTag: true })).toEqual(
      new Set(["Hedgehog", "Peacock", "Rat", "Worm", "Spider", "Albino Squirrel", "Dung Beetle", "Farmer Chicken"])
    );
  });
});
