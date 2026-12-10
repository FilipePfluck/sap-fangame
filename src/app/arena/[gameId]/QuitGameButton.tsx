"use client";

import { useState, useTransition } from "react";

const BUTTON_CLASS =
  "px-3 py-1 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-60 transition-colors";

type QuitGameButtonProps = {
  gameId: string;
  quitGame: (gameId: string) => Promise<void>;
};

// Abandon from inside a game, with the same confirm prompt as the pack menu's.
export default function QuitGameButton({ gameId, quitGame }: QuitGameButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [isQuitting, startQuitting] = useTransition();

  if (!confirming) {
    return (
      <button onClick={() => setConfirming(true)} className={BUTTON_CLASS}>
        Abandon
      </button>
    );
  }

  return (
    <div role="group" aria-label="Abandon game" className="flex items-center gap-3 text-sm">
      <span>Abandon your game? It will be deleted.</span>
      <button
        onClick={() => startQuitting(() => quitGame(gameId))}
        disabled={isQuitting}
        className={`text-red-600 ${BUTTON_CLASS}`}
      >
        Abandon game
      </button>
      <button onClick={() => setConfirming(false)} disabled={isQuitting} className={BUTTON_CLASS}>
        Keep playing
      </button>
    </div>
  );
}
