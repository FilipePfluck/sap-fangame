import { LIFE_REGAIN_TURN, STARTING_LIVES } from "@/lib/rules";

// Lives at the start of `turn`, given the lives left after the previous battle.
export function livesAtTurnStart(turn: number, lives: number): number {
  return turn === LIFE_REGAIN_TURN && lives < STARTING_LIVES ? lives + 1 : lives;
}
