import type { PetData } from "@/lib/types";
import { computeLevel } from "@/lib/board/board";

export default function LevelLabel({ pet }: { pet: PetData }) {
  return (
    <span className="text-xs text-zinc-400 dark:text-zinc-500">
      Lv{computeLevel(pet.xp)} · {pet.xp}xp
    </span>
  );
}
