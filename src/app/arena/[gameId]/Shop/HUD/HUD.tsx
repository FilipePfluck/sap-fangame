import { STARTING_LIVES } from "@/lib/rules";
import React from "react";

type HUDProps = {
  lives: number;
  trophies: number;
  turn: number;
  gold: number;
};

export function HUD({ lives, trophies, turn, gold }: HUDProps) {
  const fullLives = Array.from({ length: lives }).map((_, i) => (
    <span key={"lives-" + i} className="text-red-500">
      ♥
    </span>
  ));
  const emptyLives = Array.from({ length: STARTING_LIVES - lives }).map(
    (_, i) => (
      <span
        key={"lost-lives-" + i}
        className="text-zinc-300 dark:text-zinc-600"
      >
        ♥
      </span>
    )
  );
  const livesElements = [
    <span key={0}>Lives: </span>,
    ...fullLives,
    ...emptyLives,
  ];

  return (
    <div className="flex items-center justify-between text-sm font-medium text-zinc-600 dark:text-zinc-400">
      <span>{livesElements}</span>
      <span>Turn {turn}</span>
      <span>Trophies: {trophies}</span>
      <span className="font-bold text-yellow-600 dark:text-yellow-400">
        {gold}g
      </span>
    </div>
  );
}
