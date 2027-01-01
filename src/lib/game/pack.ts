import type { FoodType, PackData, PackTier, SerializedPack, StaticPet, Tag, TagOverview } from "@/lib/types";
import {
  ALL_PETS,
  AdultFlounder,
  Bee,
  Bus,
  Chick,
  Cow,
  Cricket,
  CUSTOMS_PETS,
  Deer,
  DirtyRat,
  Flounder,
  Fly,
  Gorilla,
  Jerboa,
  Ox,
  PET_BY_ID,
  Pigeon,
  Ram,
  Rat,
  Rooster,
  SHOP_PET_POOL,
  Scorpion,
  Sheep,
  SugarGlider,
  Turtle,
  Worm,
  ZombieCricket,
  ZombieFly,
  getAllLevelsTooltipText,
} from "@/lib/pets";
import {
  ALL_FOODS,
  Apple,
  BestApple,
  BestMilk,
  BetterApple,
  BetterMilk,
  BreadCrumbs,
  Chili,
  Coconut,
  Cupcake,
  CUSTOMS_FOODS,
  FOOD_BY_ID,
  Honey,
  Melon,
  Milk,
  Peanut,
  SHOP_FOOD_POOL,
  getFoodTooltipText,
} from "@/lib/foods";
import {
  FOODS_PER_TIER,
  MAX_SAME_TAG_PER_TIER,
  MAX_SUPER_TAGS_PER_PACK,
  MAX_TIER,
  PETS_PER_TIER,
  RESERVED_PACK_NAMES,
} from "@/lib/rules";
import { getTooltip } from "@/lib/pets/pet";
import { pickN } from "@/lib/utils/random";

export type TooltipEntry = StaticPet | FoodType;

// A pack's import/export code: JSON with the pack's name, icon pet ID, pet IDs
// and food IDs.
type PackCode = Readonly<{
  Title: string;
  Minion: number;
  Minions: readonly number[];
  Spells: readonly number[];
}>;

// Every pet and food a pack can hold: tokens are never in a pack.
export const NON_TOKEN_PETS: readonly StaticPet[] = ALL_PETS.filter((pet) => !pet.isToken);
export const NON_TOKEN_FOODS: readonly FoodType[] = ALL_FOODS.filter((food) => !food.isToken);

export class Pack {
  readonly data: PackData;

  constructor(data: PackData) {
    this.data = data;
  }

  // Throws for a pet or food ID that doesn't exist, is repeated, or is
  // outside the shop tiers. `isValid` is worked out again, not trusted.
  static fromSerialized({ name, icon, pets, foods }: SerializedPack): Pack {
    const tier = Pack.groupByTier(Pack.lookUpIds(pets, PET_BY_ID, "pet"), Pack.lookUpIds(foods, FOOD_BY_ID, "food"));
    const data = { name, icon, tier, tagOverview: Pack.countTags(tier) };
    return new Pack({ ...data, isValid: Pack.followsPackRules(data) });
  }

  // Throws for a code that isn't a pack.
  static fromCode(code: string): Pack {
    let parsed: unknown;
    try {
      parsed = JSON.parse(code);
    } catch {
      throw new Error("Not a pack code");
    }
    if (!Pack.isPackCode(parsed)) throw new Error("Not a pack code");
    return Pack.fromSerialized({
      name: parsed.Title,
      icon: parsed.Minion,
      pets: parsed.Minions,
      foods: parsed.Spells,
      isValid: false,
    });
  }

  // Random pets and foods, the right number from each tier. Tags are ignored,
  // so the pack may be WILD.
  static fromRandom({ name, icon }: Pick<SerializedPack, "name" | "icon">): Pack {
    const tiers = Array.from({ length: MAX_TIER }, (_, index) => index + 1);
    return Pack.fromSerialized({
      name,
      icon,
      pets: tiers.flatMap((tier) =>
        pickN(NON_TOKEN_PETS.filter((pet) => pet.tier === tier), PETS_PER_TIER).map((pet) => pet.id)
      ),
      foods: tiers.flatMap((tier) =>
        pickN(NON_TOKEN_FOODS.filter((food) => food.tier === tier), FOODS_PER_TIER).map((food) => food.id)
      ),
      isValid: false,
    });
  }

  // A custom pack's name can't be blank or reserved, in any case.
  static isAllowedName(name: string): boolean {
    const trimmedName = name.trim();
    return (
      trimmedName !== "" &&
      !RESERVED_PACK_NAMES.some((reserved) => reserved.toLowerCase() === trimmedName.toLowerCase())
    );
  }

  // A copy with `isValid` set; this pack is left unchanged.
  validate(): Pack {
    return new Pack({ ...this.data, isValid: Pack.followsPackRules(this.data) });
  }

  // Tags spec: some tier has more than MAX_SAME_TAG_PER_TIER pets with one
  // archetype, or the pack has more than MAX_SUPER_TAGS_PER_PACK Super tags.
  // Kept separate from isValid.
  isWild(): boolean {
    const { superTags, tierBreakdown } = this.tagOverview();
    return (
      superTags > MAX_SUPER_TAGS_PER_PACK ||
      tierBreakdown.some((tagCounts) => Object.values(tagCounts).some((count) => count > MAX_SAME_TAG_PER_TIER))
    );
  }

  // Tag counts for the UI, whether or not the pack is WILD (Tags spec).
  tagOverview(): TagOverview {
    return this.data.tagOverview;
  }

  serialize(): SerializedPack {
    const { name, icon, tier, isValid } = this.data;
    return {
      name,
      icon,
      pets: tier.flatMap(({ pets }) => pets.map((pet) => pet.id)),
      foods: tier.flatMap(({ foods }) => foods.map((food) => food.id)),
      isValid,
    };
  }

  // Every sprite the pack viewer can show for this pack.
  getSprites(): string[] {
    return Pack.getTierSprites(this.data.tier);
  }

  // The pack as an import/export code (see PackCode).
  toCode(): string {
    const { name, icon, pets, foods } = this.serialize();
    const code: PackCode = { Title: name, Minion: icon, Minions: pets, Spells: foods };
    return JSON.stringify(code);
  }

  // Splits pets and foods into the shop tiers. Throws for anything outside them.
  protected static groupByTier(pets: readonly StaticPet[], foods: readonly FoodType[]): readonly PackTier[] {
    const outsideShopTiers = [...pets, ...foods].find((entry) => entry.tier < 1 || entry.tier > MAX_TIER);
    if (outsideShopTiers) throw new Error(`${outsideShopTiers.name} is not in a shop tier`);
    return Array.from({ length: MAX_TIER }, (_, index) => ({
      pets: pets.filter((pet) => pet.tier === index + 1).map((pet) => getTooltip(pet, 1)),
      foods: foods.filter((food) => food.tier === index + 1),
    }));
  }

  // Builds PackData's tag overview from the pets' tags.
  protected static countTags(tier: readonly PackTier[]): TagOverview {
    return {
      superTags: tier.flatMap(({ pets }) => pets).reduce((total, pet) => total + pet.superTags, 0),
      tierBreakdown: tier.map(({ pets }) => {
        const tagCounts: Partial<Record<Tag, number>> = {};
        for (const tag of pets.flatMap((pet) => pet.tags)) tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
        return tagCounts;
      }),
    };
  }

  protected static getTierSprites(tiers: readonly PackTier[]): string[] {
    return tiers.flatMap(({ pets, foods }) => [...pets, ...foods].map((entry) => entry.sprite));
  }

  // Looks up each ID, throwing for unknown or repeated ones.
  private static lookUpIds<T>(ids: readonly number[], byId: Readonly<Record<number, T>>, kind: string): T[] {
    if (new Set(ids).size !== ids.length) throw new Error(`Repeated ${kind} ID`);
    return ids.map((id) => {
      if (!(id in byId)) throw new Error(`Unknown ${kind} ID ${id}`);
      return byId[id];
    });
  }

  private static isNumberArray(value: unknown): value is number[] {
    return Array.isArray(value) && value.every((item) => typeof item === "number");
  }

  private static isPackCode(value: unknown): value is PackCode {
    if (typeof value !== "object" || value === null) return false;
    const code = value as Record<string, unknown>;
    return (
      typeof code.Title === "string" &&
      typeof code.Minion === "number" &&
      Pack.isNumberArray(code.Minions) &&
      Pack.isNumberArray(code.Spells)
    );
  }

  // The pack creation rules (Pack spec), plus two token rules: no tokens in the
  // pack, and a non-token icon.
  private static followsPackRules({ name, icon, tier }: Pick<PackData, "name" | "icon" | "tier">): boolean {
    const iconPet = PET_BY_ID[icon];
    return (
      Pack.isAllowedName(name) &&
      iconPet !== undefined &&
      !iconPet.isToken &&
      tier.every(
        ({ pets, foods }) =>
          pets.length === PETS_PER_TIER &&
          foods.length === FOODS_PER_TIER &&
          [...pets, ...foods].every((entry) => !entry.isToken)
      )
    );
  }
}

type StaticPackOptions = Readonly<{
  name: string;
  icon: number;
  pets: readonly StaticPet[];
  foods: readonly FoodType[];
  // The fangame's own pets and foods, shown by the viewer's "Custom exclusive" checkbox.
  customPets: readonly StaticPet[];
  customFoods: readonly FoodType[];
}>;

// A pre-built pack. The pack creation rules and WILD only apply to custom
// packs (Pack and Tags specs), so a static pack is always valid and never WILD.
export class StaticPack extends Pack {
  readonly customTier: readonly PackTier[];

  constructor({ name, icon, pets, foods, customPets, customFoods }: StaticPackOptions) {
    const tier = Pack.groupByTier(pets, foods);
    super({ name, icon, tier, isValid: true, tagOverview: Pack.countTags(tier) });
    this.customTier = Pack.groupByTier(customPets, customFoods);
  }

  validate(): StaticPack {
    return this;
  }

  isWild(): boolean {
    return false;
  }

  getSprites(): string[] {
    return [...super.getSprites(), ...Pack.getTierSprites(this.customTier)];
  }
}

export const TURTLE_PACK = new StaticPack({
  name: "Turtle",
  icon: Turtle.id,
  pets: SHOP_PET_POOL,
  foods: SHOP_FOOD_POOL,
  customPets: CUSTOMS_PETS.filter((pet) => !pet.isToken),
  customFoods: CUSTOMS_FOODS.filter((food) => !food.isToken),
});

export const STATIC_PACKS: readonly StaticPack[] = [TURTLE_PACK];

// The tokens and foods each pet or food names, shown as extra tooltip pages.
const TOOLTIP_LINKS = new Map<TooltipEntry, readonly TooltipEntry[]>([
  [Pigeon, [BreadCrumbs]],
  [Cricket, [ZombieCricket]],
  [Worm, [Apple, BetterApple, BestApple]],
  [Rat, [DirtyRat]],
  [SugarGlider, [Cupcake]],
  [Sheep, [Ram]],
  [Turtle, [Melon]],
  [Ox, [Melon]],
  [Jerboa, [Apple]],
  [Scorpion, [Peanut]],
  [Rooster, [Chick]],
  [Cow, [Milk, BetterMilk, BestMilk]],
  [Flounder, [AdultFlounder]],
  [Deer, [Bus, Chili]],
  [Gorilla, [Coconut]],
  [Fly, [ZombieFly]],
  [Honey, [Bee]],
]);

export function isPet(entry: TooltipEntry): entry is StaticPet {
  return "abilities" in entry;
}

// The tooltip text a pet or food shows, which the search bar also searches.
export function getEntryPage(entry: TooltipEntry): string {
  return isPet(entry) ? getAllLevelsTooltipText(entry) : getFoodTooltipText(entry);
}

export function getTooltipPages(entry: TooltipEntry): readonly string[] {
  return [entry, ...(TOOLTIP_LINKS.get(entry) ?? [])].map(getEntryPage);
}
