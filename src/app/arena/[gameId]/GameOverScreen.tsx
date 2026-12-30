"use client";

import { useRouter } from "next/navigation";
import type { ApiBoard } from "@/lib/types";
import { PET_SPRITES } from "@/lib/sprites";
import BoardSlot from "./BoardSlot";

type GameOverScreenProps = {
  // The team the run ended with, front pet first.
  finalTeam: ApiBoard;
  turn: number;
  trophies: number;
};

// Shown once a run runs out of lives, instead of going straight back home.
export default function GameOverScreen({ finalTeam, turn, trophies }: GameOverScreenProps) {
  const router = useRouter();
  // Front pet on the right, as on the shop board.
  const pets = finalTeam.filter((pet) => pet !== null).reverse();

  return (
    <div className="flex flex-col items-center gap-6 w-full text-center">
      <div>
        <p className="text-4xl font-bold text-red-500">Game Over</p>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Out of lives on turn {turn} with {trophies} {trophies === 1 ? "trophy" : "trophies"}.
        </p>
      </div>

      <div>
        <p className="text-xs text-zinc-400 mb-2 uppercase tracking-wide">Final Team</p>
        <div aria-label="Final team" className="flex gap-2 justify-center">
          {pets.map((pet, i) => (
            <BoardSlot
              key={i}
              pet={pet}
              sprite={PET_SPRITES[pet.type] ?? null}
              isSelected={false}
              isTargetable={false}
              onClick={() => {}}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={() => router.push("/")}
          className="px-6 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
        >
          Back to Menu
        </button>
        {/* The pack menu, so the player picks the pack to play next. */}
        <button
          onClick={() => router.push("/packs")}
          className="px-6 py-2 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-colors"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
