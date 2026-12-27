import React, { Dispatch,  } from "react";
import {
  BattleData,
  FrozenBody,
  NextState,
  Phase,
} from "@/app/arena/[gameId]/GameClient";

export type EndTurnButtonProps = {
  loading: boolean;
  setLoading: Dispatch<boolean>;
  setError: Dispatch<string | null>;
  setBattleData: Dispatch<BattleData | null>;
  setNextState: Dispatch<NextState | null>;
  setGameWon: Dispatch<boolean>;
  setPhase: Dispatch<Phase>;
  gameId: string;
  frozenBody: FrozenBody;
};

export function EndTurnButton(props: EndTurnButtonProps) {
  async function handleEndTurn() {
    props.setLoading(true);
    const endRes = await fetch(`/api/game/${props.gameId}/end`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...props.frozenBody }),
    });

    const endData = await endRes.json();
    if (!endRes.ok) {
      props.setError(endData.error ?? "Something went wrong");
      props.setLoading(false);
      return;
    }

    const watchRes = await fetch(
      `/api/game/${props.gameId}/watch/${endData.battleId}`
    );
    const battle = await watchRes.json();
    props.setLoading(false);
    props.setBattleData(battle);
    props.setNextState(endData.nextState ?? null);
    props.setGameWon(endData.gameStatus === "WON");
    props.setPhase("battle");
  }

  return (
    <button
      onClick={handleEndTurn}
      disabled={props.loading}
      className="px-4 py-2 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-40 transition-colors"
    >
      {props.loading ? "…" : "End Turn"}
    </button>
  );
}
