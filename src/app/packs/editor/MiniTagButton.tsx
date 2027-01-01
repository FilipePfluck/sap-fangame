"use client";

import Image from "next/image";
import type { TagDisplay } from "@/lib/tags";
import Tooltip from "@/app/arena/[gameId]/Tooltip";
import { toggleButtonClass } from "../styles";
import { selectionHandlers } from "../PackFilterBar/selection";
import { wildClass } from "./highlights";

type MiniTagButtonProps = {
  tier: number;
  tag: TagDisplay;
  count: number;
  overLimit: boolean;
  selected: boolean;
  onSelect: (addToSelection: boolean) => void;
};

// A tier's tag with its count. Faded when no pet in the tier has it.
export default function MiniTagButton({ tier, tag, count, overLimit, selected, onSelect }: MiniTagButtonProps) {
  return (
    <Tooltip text={`${tag.label} ${count}`}>
      <button
        {...selectionHandlers(onSelect)}
        aria-label={`Tier ${tier} ${tag.label} ${count}`}
        aria-pressed={selected}
        className={`flex items-center gap-0.5 px-0.5 text-xs ${toggleButtonClass(selected)} ${
          count === 0 ? "opacity-40" : ""
        } ${wildClass(overLimit)}`}
      >
        <Image src={tag.sprite} alt="" width={16} height={16} />
        {count}
      </button>
    </Tooltip>
  );
}
