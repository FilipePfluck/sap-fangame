"use client";

import Image from "next/image";
import type { TagDisplay } from "@/lib/tags";
import Tooltip from "@/app/arena/[gameId]/Tooltip";
import { toggleButtonClass } from "../styles";
import { selectionHandlers } from "./selection";

type TagButtonProps = {
  tag: TagDisplay;
  selected: boolean;
  onSelect: (addToSelection: boolean) => void;
};

export default function TagButton({ tag, selected, onSelect }: TagButtonProps) {
  return (
    // The tooltip wrapper takes the button's share of the row.
    <Tooltip text={tag.label} className="relative flex-1 min-w-0">
      <button
        {...selectionHandlers(onSelect)}
        aria-label={tag.label}
        aria-pressed={selected}
        className={`w-full p-0.5 ${toggleButtonClass(selected)}`}
      >
        <div className="relative w-full aspect-square">
          <Image src={tag.sprite} alt={tag.label} fill sizes="32px" className="object-contain" />
        </div>
      </button>
    </Tooltip>
  );
}
