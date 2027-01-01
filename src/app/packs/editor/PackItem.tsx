"use client";

import Image from "next/image";
import { SUPER_TAG_DISPLAY, TAG_DISPLAY, type TagDisplay } from "@/lib/tags";
import { getTooltipPages, isPet, type TooltipEntry } from "@/lib/game/pack";
import Tooltip from "@/app/arena/[gameId]/Tooltip";
import { ITEM_HIGHLIGHT_CLASSES, type ItemHighlight } from "./highlights";

// A pet's tags, then one Super icon per Super tag.
function getTagSprites(entry: TooltipEntry): readonly TagDisplay[] {
  if (!isPet(entry)) return [];
  return [...entry.tags.map((tag) => TAG_DISPLAY[tag]), ...Array<TagDisplay>(entry.superTags).fill(SUPER_TAG_DISPLAY)];
}

type PackItemProps = {
  entry: TooltipEntry;
  selected: boolean;
  highlight: ItemHighlight;
  // Tags one more pet would push past their WILD limit.
  tagsAtLimit: ReadonlySet<TagDisplay>;
  onToggle: () => void;
};

export default function PackItem({ entry, selected, highlight, tagsAtLimit, onToggle }: PackItemProps) {
  return (
    // Only the first page: clicking toggles the item instead of turning pages.
    <Tooltip text={getTooltipPages(entry)[0]}>
      <div className="flex w-12 flex-col items-center">
        {/* Foods have no tags, but keep the row so items line up. */}
        <div aria-label={`${entry.name} tags`} className="flex h-4 gap-px">
          {getTagSprites(entry).map((tag, index) => (
            <Image
              key={index}
              src={tag.sprite}
              alt={tag.label}
              width={16}
              height={16}
              // Adding this pet would make the pack WILD.
              className={!selected && tagsAtLimit.has(tag) ? "opacity-30" : ""}
            />
          ))}
        </div>
        <button
          onClick={onToggle}
          aria-label={entry.name}
          aria-pressed={selected}
          className={`relative w-12 h-12 rounded-lg border-2 ${ITEM_HIGHLIGHT_CLASSES[highlight]}`}
        >
          <Image src={entry.sprite} alt={entry.name} fill sizes="48px" unoptimized className="object-contain p-0.5" />
        </button>
      </div>
    </Tooltip>
  );
}
