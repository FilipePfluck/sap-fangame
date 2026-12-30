import { requireNamedPlayer } from "@/lib/player";
import { startGame } from "@/app/actions/game";
import BackLink from "./BackLink";
import PackMenu from "./PackMenu";

export default async function PacksPage() {
  await requireNamedPlayer();

  return (
    <>
      <BackLink href="/" />
      <PackMenu startGame={startGame} />
    </>
  );
}
