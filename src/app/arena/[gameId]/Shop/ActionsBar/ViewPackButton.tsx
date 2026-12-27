import React, { Dispatch } from "react";
import Tooltip from "@/app/arena/[gameId]/Tooltip";

export type ViewPackButtonProps = {
  setPackViewerOpen: Dispatch<boolean>;
};

export function ViewPackButton({ setPackViewerOpen }: ViewPackButtonProps) {
  return (
    <Tooltip text="View pack">
      <button
        onClick={() => setPackViewerOpen(true)}
        aria-label="View pack"
        className="px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
      >
        🐾
      </button>
    </Tooltip>
  );
}
