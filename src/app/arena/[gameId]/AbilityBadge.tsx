import type { PetData } from "@/lib/types";
import { describeAbilityStatus, getAbilityStatus } from "@/lib/pets/ability-status";

// Hangs off the corner of a pet's card, clear of its stats: the uses its limited ability has left ("2"), or
// how far its counting ability has got ("1/4").
export default function AbilityBadge({ pet }: { pet: PetData }) {
  const status = getAbilityStatus(pet);
  if (!status) return null;
  const isUses = status.kind === "uses";
  const label = describeAbilityStatus(status);
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={[
        "absolute -bottom-2 -left-2 min-w-4 h-4 px-0.5 rounded-full text-[10px] font-semibold leading-4 text-center",
        isUses
          ? "bg-zinc-700 text-white dark:bg-zinc-300 dark:text-zinc-900"
          : "bg-indigo-600 text-white dark:bg-indigo-300 dark:text-zinc-900",
      ].join(" ")}
    >
      {isUses ? status.left : `${status.current}/${status.required}`}
    </span>
  );
}
