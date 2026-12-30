// As in SAP, a player who has lost a life gets one back at the start of this turn.
export const LIFE_REGAIN_TURN = 3;

// Lives at the start of `turn`, given the lives left after the previous battle.
// A run that is already lost stays lost.
export function livesAtTurnStart(turn: number, lives: number, hasLostALife: boolean): number {
  if (turn === LIFE_REGAIN_TURN && lives > 0 && hasLostALife) return lives + 1;
  return lives;
}
