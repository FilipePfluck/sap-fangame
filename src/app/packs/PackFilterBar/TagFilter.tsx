"use client";

import { ALL_TAGS, SUPER_TAG_DISPLAY, TAG_DISPLAY } from "@/lib/tags";
import type { PackFilter } from "./packFilter";
import { selectSuperTag, selectTag } from "./selection";
import TagButton from "./TagButton";

type TagFilterProps = {
  filter: PackFilter;
  onFilterChange: (filter: PackFilter) => void;
};

// One row: each tag shrinks to share the width.
export default function TagFilter({ filter, onFilterChange }: TagFilterProps) {
  return (
    <div role="group" aria-label="Tags" className="flex gap-1">
      {ALL_TAGS.map((tag) => (
        <TagButton
          key={tag}
          tag={TAG_DISPLAY[tag]}
          selected={filter.tags.includes(tag)}
          onSelect={(addToSelection) => onFilterChange(selectTag(filter, tag, addToSelection))}
        />
      ))}
      <TagButton
        tag={SUPER_TAG_DISPLAY}
        selected={filter.superTag}
        onSelect={(addToSelection) => onFilterChange(selectSuperTag(filter, addToSelection))}
      />
    </div>
  );
}
