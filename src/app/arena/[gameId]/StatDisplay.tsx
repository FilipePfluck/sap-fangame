import type { PetData } from "@/lib/types";

export default function StatDisplay({ pet }: { pet: PetData }) {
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