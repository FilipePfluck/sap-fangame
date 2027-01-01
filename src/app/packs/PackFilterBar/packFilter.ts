import type { Tag } from "@/lib/types";
import { CUSTOMS_PETS, TURTLE_PACK_PETS } from "@/lib/pets";
import { CUSTOMS_FOODS, TURTLE_PACK_FOODS } from "@/lib/foods";
import { getEntryPage, isPet, type TooltipEntry } from "@/lib/game/pack";

// The packs pets and foods come from, for the pack filters, in the pack
// editor's order. Only Turtle and Custom have any so far.
export enum PackSource {
  Turtle,
  Custom,
  Bee,
  Bell,
  Cheetah,
  Invasive,
  King,
  Leaf,
  Roomba,
  Shift,
}

export const PACK_SOURCE_NAMES: Readonly<Record<PackSource, string>> = {
  [PackSource.Turtle]: "Turtle",
  [PackSource.Custom]: "Custom",
  [PackSource.Bee]: "Bee",
  [PackSource.Bell]: "Bell",
  [PackSource.Cheetah]: "Cheetah",
  [PackSource.Invasive]: "Invasive",
  [PackSource.King]: "King",
  [PackSource.Leaf]: "Leaf",
  [PackSource.Roomba]: "Roomba",
  [PackSource.Shift]: "Shift",
};

// Each pack's icon.
export const PACK_SOURCE_SPRITES: Readonly<Record<PackSource, string>> = {
  [PackSource.Turtle]: "/sap/pack_turtle.png",
  [PackSource.Custom]: "/sap/pack_custom.png",
  [PackSource.Bee]: "/sap/pack_bee.png",
  [PackSource.Bell]: "/sap/pack_bell.png",
  [PackSource.Cheetah]: "/sap/pack_cheetah.png",
  [PackSource.Invasive]: "/sap/pack_invasive.png",
  [PackSource.King]: "/sap/pack_king.png",
  [PackSource.Leaf]: "/sap/pack_leaf.png",
  [PackSource.Roomba]: "/sap/pack_roomba.png",
  [PackSource.Shift]: "/sap/pack_shift.png",
};

// Numeric enums also map names back to values; keep only the values.
export const ALL_PACK_SOURCES: readonly PackSource[] = Object.values(PackSource).filter(
  (source): source is PackSource => typeof source === "number"
);

const PACK_SOURCE_ENTRIES: Readonly<Record<PackSource, ReadonlySet<TooltipEntry>>> = {
  [PackSource.Turtle]: new Set([...TURTLE_PACK_PETS, ...TURTLE_PACK_FOODS]),
  [PackSource.Custom]: new Set([...CUSTOMS_PETS, ...CUSTOMS_FOODS]),
  [PackSource.Bee]: new Set(),
  [PackSource.Bell]: new Set(),
  [PackSource.Cheetah]: new Set(),
  [PackSource.Invasive]: new Set(),
  [PackSource.King]: new Set(),
  [PackSource.Leaf]: new Set(),
  [PackSource.Roomba]: new Set(),
  [PackSource.Shift]: new Set(),
};

// The search bar's `pack:turtle`, `pack:custom`, ... queries.
const PACK_QUERIES: ReadonlyMap<string, PackSource> = new Map(
  ALL_PACK_SOURCES.map((source) => [`pack:${PACK_SOURCE_NAMES[source].toLowerCase()}`, source])
);

function matchesQueryWord(entry: TooltipEntry, word: string): boolean {
  const source = PACK_QUERIES.get(word);
  return source !== undefined
    ? PACK_SOURCE_ENTRIES[source].has(entry)
    : getEntryPage(entry).toLowerCase().includes(word);
}

// The pack editor's filters. Each kind narrows the list: an entry must be in
// one of the selected tiers, come from one of the selected packs, have one of
// the selected tags (or Super), and match every query word. An empty selection
// doesn't narrow.
export type PackFilter = Readonly<{
  tiers: readonly number[];
  packSources: readonly PackSource[];
  tags: readonly Tag[];
  // Pets with Super tags, alongside `tags`.
  superTag: boolean;
  // Words to find in the name or tooltip text. `pack:turtle`, `pack:custom`,
  // ... match by pack instead.
  query: string;
}>;

export const NO_PACK_FILTER: PackFilter = { tiers: [], packSources: [], tags: [], superTag: false, query: "" };

export function filterPack<T extends TooltipEntry>(
  entries: readonly T[],
  { tiers, packSources, tags, superTag, query }: PackFilter
): T[] {
  const words = query.toLowerCase().split(/\s+/).filter((word) => word !== "");
  const filtersTags = tags.length > 0 || superTag;
  return entries.filter(
    (entry) =>
      (tiers.length === 0 || tiers.includes(entry.tier)) &&
      (packSources.length === 0 || packSources.some((source) => PACK_SOURCE_ENTRIES[source].has(entry))) &&
      // Foods have no tags, so a tag or Super filter leaves them out.
      (!filtersTags ||
        (isPet(entry) && (entry.tags.some((tag) => tags.includes(tag)) || (superTag && entry.superTags > 0)))) &&
      words.every((word) => matchesQueryWord(entry, word))
  );
}
