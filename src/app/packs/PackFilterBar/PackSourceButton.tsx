"use client";

import Image from "next/image";
import Tooltip from "@/app/arena/[gameId]/Tooltip";
import { toggleButtonClass } from "../styles";
import { PACK_SOURCE_NAMES, PACK_SOURCE_SPRITES, type PackSource } from "./packFilter";
import { selectionHandlers } from "./selection";

type PackSourceButtonProps = {
  source: PackSource;
  selected: boolean;
  onSelect: (addToSelection: boolean) => void;
  // The small version in each tier's heading.
  mini?: boolean;
};

export default function PackSourceButton({ source, selected, onSelect, mini = false }: PackSourceButtonProps) {
  const name = PACK_SOURCE_NAMES[source];
  const iconSize = mini ? 16 : 28;
  return (
    <Tooltip text={name}>
      <button
        {...selectionHandlers(onSelect)}
        aria-label={`${name} pack`}
        aria-pressed={selected}
        className={`flex items-center justify-center p-0.5 ${toggleButtonClass(selected)}`}
      >
        <Image src={PACK_SOURCE_SPRITES[source]} alt={name} width={iconSize} height={iconSize} />
      </button>
    </Tooltip>
  );
}
