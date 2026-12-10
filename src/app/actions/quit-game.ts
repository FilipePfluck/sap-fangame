"use server";

import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { deleteActiveGame } from "@/lib/game/active-game";

// Abandons the player's game from inside it, then goes to the pack menu to
// start another. Does nothing to a game that isn't theirs or is already over.
export async function quitGame(gameId: string) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  await deleteActiveGame(session.user.id, gameId);
  redirect("/packs");
}
