"use client";

import { toggleButtonClass } from "../styles";
import type { PackFilter } from "./packFilter";
import { TIER_DICE, selectTier, selectionHandlers } from "./selection";

type TierFilterProps = {
  filter: PackFilter;
  onFilterChange: (filter: PackFilter) => void;
};

export default function TierFilter({ filter, onFilterChange }: TierFilterProps) {
  return (
    <>
      {TIER_DICE.map((die, index) => {
        const tier = index + 1;
        const selected = filter.tiers.includes(tier);
        return (
          <button
            key={tier}
            {...selectionHandlers((addToSelection) => onFilterChange(selectTier(filter, tier, addToSelection)))}
            aria-label={`Tier ${tier}`}
            aria-pressed={selected}
            className={`px-2 py-1 text-2xl leading-none ${toggleButtonClass(selected)}`}
          >
            {die}
          </button>
        );
      })}
    </>
  );
}
