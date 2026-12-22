"use client";

import Image from "next/image";
import type { PetData } from "@/lib/types";
import { FOOD_SPRITES } from "@/lib/sprites";
import { PET_REGISTRY, getPetTooltipText } from "@/lib/pets";
import { getPerkTooltipText } from "@/lib/foods";
import Tooltip from "./Tooltip";
import { computeLevel } from "@/lib/board/board";

type BoardSlotProps = {
  pet: PetData | null;
  sprite: string | null;
  isSelected: boolean;
  isTargetable: boolean;
  onClick: () => void;
};

export default function BoardSlot({
  pet,
  sprite,
  isSelected,
  isTargetable,
  onClick,
}: BoardSlotProps) {
  const level = pet ? computeLevel(pet.xp) : 1;
  return (
    <button
      onClick={onClick}
      className={[
        "relative w-20 h-20 rounded-xl border-2 flex flex-col items-center justify-center p-1 transition-all",
        isSelected
          ? "border-green-400 ring-2 ring-green-400 bg-green-50 dark:bg-green-900/20 cursor-pointer"
          : pet
            ? "border-zinc-400 dark:border-zinc-500 bg-zinc-50 dark:bg-zinc-800 cursor-pointer hover:border-zinc-500"
            : isTargetable
              ? "border-dashed border-amber-400 bg-amber-50 dark:bg-amber-900/10 cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/20"
              : "border-dashed border-zinc-300 dark:border-zinc-600 bg-transparent cursor-default",
      ].join(" ")}
    >
      {pet && sprite ? (
        <>
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            Lv{level} · {pet.xp}xp
          </span>
          <Tooltip text={getPetTooltipText(PET_REGISTRY[pet.type], level)}>
            <div className="relative w-10 h-10">
              <Image
                src={sprite}
                alt={pet.type}
                fill
                className="object-contain"
              />
            </div>
          </Tooltip>
          <StatDisplay pet={pet}></StatDisplay>
          {pet.perk && FOOD_SPRITES[pet.perk.name] && (
            <Tooltip
              text={getPerkTooltipText(pet.perk.name)}
              className="absolute top-1 right-1 w-4 h-4"
            >
              <Image
                src={FOOD_SPRITES[pet.perk.name]}
                alt={pet.perk.name}
                fill
                className="object-contain"
              />
            </Tooltip>
          )}
        </>
      ) : (
        <span className="text-zinc-300 dark:text-zinc-600 text-lg">+</span>
      )}
    </button>
  );
}

function StatDisplay({ pet }: { pet: PetData }) {
  const trueAttack = pet.attack + pet.tempAttack;
  const trueHealth = pet.health + pet.tempHealth;
  const underline = [
    pet.tempAttack > 0 ? "underline" : "",
    pet.tempHealth > 0 ? "underline" : "",
  ];
  return (
    <span className="text-xs text-zinc-500 dark:text-zinc-400">
      <span className={underline[0]}>{trueAttack}</span>
      <span>/</span>
      <span className={underline[1]}>{trueHealth}</span>
    </span>
  );
}