"use client";

import { BUTTON_CLASS } from "../styles";
import type { PackFilter } from "./packFilter";

type SearchFilterProps = {
  filter: PackFilter;
  onFilterChange: (filter: PackFilter) => void;
};

export default function SearchFilter({ filter, onFilterChange }: SearchFilterProps) {
  const { query } = filter;
  return (
    <div className={`flex flex-1 min-w-48 items-center gap-2 px-3 py-1 ${BUTTON_CLASS}`}>
      <span aria-hidden>🔍</span>
      <input
        value={query}
        onChange={(event) => onFilterChange({ ...filter, query: event.target.value })}
        placeholder="Search..."
        aria-label="Search"
        className="flex-1 bg-transparent outline-none"
      />
      {query && (
        <button onClick={() => onFilterChange({ ...filter, query: "" })} aria-label="Clear search">
          ✕
        </button>
      )}
    </div>
  );
}
