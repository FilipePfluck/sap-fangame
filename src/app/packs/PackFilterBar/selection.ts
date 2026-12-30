import type { MouseEvent } from "react";
import type { Tag } from "@/lib/types";
import type { PackFilter, PackSource } from "./packFilter";

// Index 0 is tier 1.
export const TIER_DICE = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"] as const;

// Left click selects only `item`, or clears it if it's already the only one.
// Right click (`addToSelection`) adds or removes it, keeping the rest.
function select<T>(selected: readonly T[], item: T, addToSelection: boolean): T[] {
  if (addToSelection) return selected.includes(item) ? selected.filter((other) => other !== item) : [...selected, item];
  return selected.length === 1 && selected[0] === item ? [] : [item];
}

export function selectTier(filter: PackFilter, tier: number, addToSelection: boolean): PackFilter {
  return { ...filter, tiers: select(filter.tiers, tier, addToSelection) };
}

// Like searching `pack:turtle`.
export function selectPackSource(filter: PackFilter, source: PackSource, addToSelection: boolean): PackFilter {
  return { ...filter, packSources: select(filter.packSources, source, addToSelection) };
}

// Super counts as one of the tags: a left click on either clears the other.
export function selectTag(filter: PackFilter, tag: Tag, addToSelection: boolean): PackFilter {
  if (addToSelection) return { ...filter, tags: select(filter.tags, tag, true) };
  const onlyThisTag = !filter.superTag && filter.tags.length === 1 && filter.tags[0] === tag;
  return { ...filter, tags: onlyThisTag ? [] : [tag], superTag: false };
}

export function selectSuperTag(filter: PackFilter, addToSelection: boolean): PackFilter {
  if (addToSelection) return { ...filter, superTag: !filter.superTag };
  const onlySuper = filter.superTag && filter.tags.length === 0;
  return { ...filter, tags: [], superTag: !onlySuper };
}

// Handlers for a die or tag button: left click selects one, right click several.
export function selectionHandlers(onSelect: (addToSelection: boolean) => void) {
  return {
    onClick: () => onSelect(false),
    onContextMenu: (event: MouseEvent) => {
      event.preventDefault();
      onSelect(true);
    },
  };
}
