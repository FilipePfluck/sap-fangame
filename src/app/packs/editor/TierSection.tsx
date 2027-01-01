"use client";

import { ALL_TAGS, SUPER_TAG_DISPLAY, TAG_DISPLAY } from "@/lib/tags";
import type { FoodType, StaticPet, TagOverview } from "@/lib/types";
import { FOODS_PER_TIER, MAX_SAME_TAG_PER_TIER, MAX_SUPER_TAGS_PER_PACK, PETS_PER_TIER } from "@/lib/rules";
import { toggleButtonClass } from "../styles";
import { ALL_PACK_SOURCES, type PackFilter } from "../PackFilterBar/packFilter";
import PackSourceButton from "../PackFilterBar/PackSourceButton";
import {
  TIER_DICE,
  selectPackSource,
  selectSuperTag,
  selectTag,
  selectTier,
  selectionHandlers,
} from "../PackFilterBar/selection";
import { ItemHighlight, invalidClass } from "./highlights";
import MiniTagButton from "./MiniTagButton";
import PackItem from "./PackItem";

type TierSectionProps = {
  tier: number;
  tagCounts: TagOverview["tierBreakdown"][number];
  superTagCount: number;
  // The whole pack's, for the pack-wide Super limit.
  packSuperTags: number;
  filter: PackFilter;
  onFilterChange: (filter: PackFilter) => void;
  pets: readonly StaticPet[];
  foods: readonly FoodType[];
  petCount: number;
  foodCount: number;
  selectedPetIds: readonly number[];
  selectedFoodIds: readonly number[];
  onTogglePet: (id: number) => void;
  onToggleFood: (id: number) => void;
};

export default function TierSection({
  tier,
  tagCounts,
  superTagCount,
  packSuperTags,
  filter,
  onFilterChange,
  pets,
  foods,
  petCount,
  foodCount,
  selectedPetIds,
  selectedFoodIds,
  onTogglePet,
  onToggleFood,
}: TierSectionProps) {
  const tagsAtLimit = new Set(
    ALL_TAGS.filter((tag) => (tagCounts[tag] ?? 0) >= MAX_SAME_TAG_PER_TIER).map((tag) => TAG_DISPLAY[tag])
  );
  if (packSuperTags >= MAX_SUPER_TAGS_PER_PACK) tagsAtLimit.add(SUPER_TAG_DISPLAY);

  function getPetHighlight(pet: StaticPet): ItemHighlight {
    if (!selectedPetIds.includes(pet.id)) return ItemHighlight.None;
    if (petCount > PETS_PER_TIER) return ItemHighlight.Invalid;
    const isWildReason =
      pet.tags.some((tag) => (tagCounts[tag] ?? 0) > MAX_SAME_TAG_PER_TIER) ||
      (packSuperTags > MAX_SUPER_TAGS_PER_PACK && pet.superTags > 0);
    return isWildReason ? ItemHighlight.Wild : ItemHighlight.Selected;
  }

  function getFoodHighlight(food: FoodType): ItemHighlight {
    if (!selectedFoodIds.includes(food.id)) return ItemHighlight.None;
    return foodCount > FOODS_PER_TIER ? ItemHighlight.Invalid : ItemHighlight.Selected;
  }

  return (
    <section aria-label={`Tier ${tier} section`} className="flex flex-col gap-2 border-b border-zinc-200 dark:border-zinc-700 pb-4 last:border-b-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-medium">Tier {tier}</h2>
        {/* Like the main tags, packs and dice: clicking selects them there too. */}
        <div role="group" aria-label={`Tier ${tier} tags`} className="flex flex-wrap gap-0.5">
          {ALL_TAGS.map((tag) => (
            <MiniTagButton
              key={tag}
              tier={tier}
              tag={TAG_DISPLAY[tag]}
              count={tagCounts[tag] ?? 0}
              overLimit={(tagCounts[tag] ?? 0) > MAX_SAME_TAG_PER_TIER}
              selected={filter.tags.includes(tag)}
              onSelect={(addToSelection) => onFilterChange(selectTag(filter, tag, addToSelection))}
            />
          ))}
          <MiniTagButton
            tier={tier}
            tag={SUPER_TAG_DISPLAY}
            count={superTagCount}
            // The Super limit is for the whole pack, shown next to the badge.
            overLimit={false}
            selected={filter.superTag}
            onSelect={(addToSelection) => onFilterChange(selectSuperTag(filter, addToSelection))}
          />
        </div>
        <div role="group" aria-label={`Tier ${tier} packs`} className="flex flex-wrap gap-0.5">
          {ALL_PACK_SOURCES.map((source) => (
            <PackSourceButton
              key={source}
              source={source}
              selected={filter.packSources.includes(source)}
              onSelect={(addToSelection) => onFilterChange(selectPackSource(filter, source, addToSelection))}
              mini
            />
          ))}
        </div>
        <div role="group" aria-label={`Tier ${tier} dice`} className="ml-auto flex gap-0.5">
          {TIER_DICE.map((die, index) => {
            const dieTier = index + 1;
            const selected = filter.tiers.includes(dieTier);
            return (
              <button
                key={dieTier}
                {...selectionHandlers((addToSelection) => onFilterChange(selectTier(filter, dieTier, addToSelection)))}
                aria-label={`Show tier ${dieTier}`}
                aria-pressed={selected}
                className={`px-1 text-lg leading-none ${toggleButtonClass(selected)}`}
              >
                {die}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="flex flex-1 min-w-0 flex-col gap-1">
          <span className={`text-sm text-zinc-600 dark:text-zinc-400 ${invalidClass(petCount !== PETS_PER_TIER)}`}>
            Pets {petCount} / {PETS_PER_TIER}
          </span>
          <div role="group" aria-label={`Tier ${tier} pets`} className="flex flex-wrap gap-1">
            {pets.map((pet) => (
              <PackItem
                key={pet.id}
                entry={pet}
                selected={selectedPetIds.includes(pet.id)}
                highlight={getPetHighlight(pet)}
                tagsAtLimit={tagsAtLimit}
                onToggle={() => onTogglePet(pet.id)}
              />
            ))}
          </div>
        </div>
        <div className="flex w-48 shrink-0 flex-col gap-1">
          <span className={`text-sm text-zinc-600 dark:text-zinc-400 ${invalidClass(foodCount !== FOODS_PER_TIER)}`}>
            Foods {foodCount} / {FOODS_PER_TIER}
          </span>
          <div role="group" aria-label={`Tier ${tier} foods`} className="flex flex-wrap gap-1">
            {foods.map((food) => (
              <PackItem
                key={food.id}
                entry={food}
                selected={selectedFoodIds.includes(food.id)}
                highlight={getFoodHighlight(food)}
                tagsAtLimit={tagsAtLimit}
                onToggle={() => onToggleFood(food.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
