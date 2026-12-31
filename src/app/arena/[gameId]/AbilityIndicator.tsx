import type { PetData } from "@/lib/types";
import { AbilityStatusKind, describeAbilityStatus, getAbilityStatus } from "@/lib/pets/ability-status";

// On the corner of a pet's card: the uses its ability has left ("2"), or how
// far its counter is ("1/4").
export default function AbilityIndicator({ pet }: { pet: PetData }) {
  const status = getAbilityStatus(pet);
  if (!status) return null;
  const isLimit = status.kind === AbilityStatusKind.Limit;
  const label = describeAbilityStatus(status);
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={[
        "absolute -bottom-2 -left-2 min-w-4 h-4 px-0.5 rounded-full text-[10px] font-semibold leading-4 text-center",
        isLimit
          ? "bg-zinc-700 text-white dark:bg-zinc-300 dark:text-zinc-900"
          : "bg-zinc-200 text-zinc-700 dark:bg-zinc-600 dark:text-zinc-100",
      ].join(" ")}
    >
      {isLimit ? status.left : `${status.current}/${status.required}`}
    </span>
  );
}
