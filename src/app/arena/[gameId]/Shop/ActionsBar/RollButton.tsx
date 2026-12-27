import React, { Dispatch } from "react";
import { ROLL_COST } from "@/lib/game/costs";
import { FrozenBody } from "@/app/arena/[gameId]/GameClient";

export type RollButtonProps = {
  gold: number;
  gameId: string;
  loading: boolean;
  frozenBody: FrozenBody;
  setLoading: Dispatch<React.SetStateAction<boolean>>;
  updateState: (res: Response) => Promise<void>;
};

export function RollButton(props: RollButtonProps) {
  async function handleRoll() {
    console.log("Handle roll was called");

    props.setLoading(true);
    const res = await fetch(`/api/game/${props.gameId}/roll`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...props.frozenBody,
      }),
    });

    console.log("Response received: ", JSON.stringify(res));
    await props.updateState(res);
    console.log("Props updated!");
  }

  const disabled = props.loading || props.gold < ROLL_COST;
  return (
    <button
      onClick={handleRoll}
      disabled={disabled}
      className="px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-40 transition-colors"
    >
      Roll ({ROLL_COST}g)
    </button>
  );
}
