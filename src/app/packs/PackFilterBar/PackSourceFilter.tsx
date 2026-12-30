"use client";

import { ALL_PACK_SOURCES, type PackFilter } from "./packFilter";
import PackSourceButton from "./PackSourceButton";
import { selectPackSource } from "./selection";

type PackSourceFilterProps = {
  filter: PackFilter;
  onFilterChange: (filter: PackFilter) => void;
};

export default function PackSourceFilter({ filter, onFilterChange }: PackSourceFilterProps) {
  return (
    <div role="group" aria-label="Packs" className="flex flex-wrap gap-1">
      {ALL_PACK_SOURCES.map((source) => (
        <PackSourceButton
          key={source}
          source={source}
          selected={filter.packSources.includes(source)}
          onSelect={(addToSelection) => onFilterChange(selectPackSource(filter, source, addToSelection))}
        />
      ))}
    </div>
  );
}
