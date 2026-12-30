"use client";

import type { ReactNode } from "react";
import type { PackFilter } from "./packFilter";
import PackSourceFilter from "./PackSourceFilter";
import SearchFilter from "./SearchFilter";
import TagFilter from "./TagFilter";
import TierFilter from "./TierFilter";

type PackFilterBarProps = {
  filter: PackFilter;
  onFilterChange: (filter: PackFilter) => void;
  // Extra buttons after the search bar.
  children?: ReactNode;
};

export default function PackFilterBar({ filter, onFilterChange, children }: PackFilterBarProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <TierFilter filter={filter} onFilterChange={onFilterChange} />
        <SearchFilter filter={filter} onFilterChange={onFilterChange} />
        {children}
      </div>
      <PackSourceFilter filter={filter} onFilterChange={onFilterChange} />
      <TagFilter filter={filter} onFilterChange={onFilterChange} />
    </div>
  );
}
