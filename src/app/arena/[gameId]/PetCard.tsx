import Image from "next/image";
import type { PetData } from "@/lib/types";
import { PET_SPRITES, FOOD_SPRITES } from "@/lib/sprites";
import { PetInstance } from "@/lib/pets/pet";
import { getPerkTooltipText } from "@/lib/foods";
import Tooltip from "./Tooltip";
import AbilityIndicator from "./BoardSlot/AbilityIndicator";
import LevelLabel from "./BoardSlot/LevelLabel";
import StatDisplay from "./BoardSlot/StatDisplay";

export default function PetCard({
  pet,
  facing,
  animClass = "",
}: {
  pet: PetData;
  facing: "left" | "right";
  animClass?: string;
}) {
  const sprite = PET_SPRITES[pet.type];
  return (
    <div
      className={[
        "relative w-20 h-20 rounded-xl border-2 border-zinc-400 dark:border-zinc-500 bg-zinc-50 dark:bg-zinc-800 flex flex-col items-center justify-center p-1",
        animClass,
      ].join(" ")}
    >
      <LevelLabel pet={pet} />
      {sprite ? (
        <Tooltip text={new PetInstance(pet).getTooltipText()}>
          <div
            className="relative w-10 h-10"
            style={facing === "right" ? { transform: "scaleX(-1)" } : undefined}
          >
            <Image src={sprite} alt={pet.type} fill className="object-contain" />
          </div>
        </Tooltip>
      ) : (
        <span className="text-xs font-semibold">{pet.type}</span>
      )}
      <StatDisplay pet={pet}></StatDisplay>
      <AbilityIndicator pet={pet} />
      {pet.perk && FOOD_SPRITES[pet.perk.name] && (
        <Tooltip
          text={getPerkTooltipText(pet.perk.name)}
          className="absolute -bottom-1 -right-1 w-4 h-4"
        >
          <Image src={FOOD_SPRITES[pet.perk.name]} alt={pet.perk.name} fill className="object-contain" />
        </Tooltip>
      )}
    </div>
  );
}
