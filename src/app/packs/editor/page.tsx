import { requireNamedPlayer } from "@/lib/player";
import BackLink from "../BackLink";
import PackEditor from "./PackEditor";

export default async function PackEditorPage() {
  await requireNamedPlayer();

  return (
    <>
      <BackLink href="/packs" />
      <PackEditor />
    </>
  );
}
