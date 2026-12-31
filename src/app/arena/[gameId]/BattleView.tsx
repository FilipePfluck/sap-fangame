"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { BattleStep, PetData } from "@/lib/types";
import { PET_SPRITES, FOOD_SPRITES } from "@/lib/sprites";
import { getTeamPetTooltipText } from "@/lib/pets/ability-status";
import { getPerkTooltipText } from "@/lib/foods";
import { startGame } from "@/app/actions/game";
import Tooltip from "./Tooltip";
import AbilityIndicator from "./AbilityIndicator";
import LevelLabel from "./LevelLabel";
import StatDisplay from "@/app/arena/[gameId]/StatDisplay";

type BattleData = {
  opponentTeam: PetData[];
  opponentName: string | null;
  result: "WIN" | "DRAW" | "LOSS";
  steps: BattleStep[];
};

type BattleViewProps = {
  battleData: BattleData;
  gameWon: boolean;
  gameLost: boolean;
  onBackToShop: () => void;
};

type AnimatingPet = { pet: PetData; animClass: string };

export default function BattleView({ battleData, gameWon, gameLost, onBackToShop }: BattleViewProps) {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const prevStepRef = useRef<BattleStep | null>(null);
  const done = stepIndex >= battleData.steps.length - 1;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => {
      prevStepRef.current = battleData.steps[stepIndex];
      setStepIndex((i) => i + 1);
    }, 1200);
    return () => clearTimeout(timer);
  }, [stepIndex, done, battleData.steps]);

  const currentStep = battleData.steps[stepIndex];
  // As it went into this battle, before anything fainted.
  const finalTeam = battleData.steps[0].attackerTeam;
  const prevStep = prevStepRef.current;

  function getAttackerAnim(index: number): string {
    if (!prevStep || stepIndex === 0) return "";
    // Front pet (index 0) is attacking this step
    if (index === 0 && prevStep.attackerTeam.length > 0) return "animate-sap-attack";
    return "";
  }

  function getDefenderAnim(index: number): string {
    if (!prevStep || stepIndex === 0) return "";
    if (index === 0 && prevStep.defenderTeam.length > 0) return "animate-sap-attack";
    return "";
  }

  function wasFainting(
    prevTeam: PetData[],
    currentTeam: PetData[]
  ): AnimatingPet[] {
    if (!prevStep) return [];
    // Pets that existed in prev step but are gone now
    const fainted = prevTeam.slice(currentTeam.length);
    return fainted.map((pet) => ({ pet, animClass: "animate-sap-faint" }));
  }

  const faintedAttackers = wasFainting(
    prevStep?.attackerTeam ?? [],
    currentStep.attackerTeam
  );
  const faintedDefenders = wasFainting(
    prevStep?.defenderTeam ?? [],
    currentStep.defenderTeam
  );

  const resultColor =
    battleData.result === "WIN"
      ? "text-green-500"
      : battleData.result === "LOSS"
      ? "text-red-500"
      : "text-zinc-400";

  return (
    <div className="flex flex-col items-center gap-8 w-full">
      <h2 className="text-lg font-semibold text-zinc-500 dark:text-zinc-400">Battle</h2>

      <div className="flex items-center justify-center gap-8">
        {/* Player team — facing right (sprite art faces left, so it is mirrored) */}
        <div className="flex flex-row-reverse gap-2">
          {currentStep.attackerTeam.map((pet, i) => (
            <PetCard
              key={i}
              pet={pet}
              facing="right"
              animClass={getAttackerAnim(i)}
            />
          ))}
          {faintedAttackers.map(({ pet, animClass }, i) => (
            <PetCard key={`faint-a-${i}`} pet={pet} facing="right" animClass={animClass} />
          ))}
        </div>

        <span className="text-2xl font-bold text-zinc-400">VS</span>

        {/* Enemy team — facing left (native sprite direction) */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            {battleData.opponentName ?? "Ghost"}
          </span>
          <div className="flex flex-row gap-2">
            {currentStep.defenderTeam.map((pet, i) => (
              <PetCard
                key={i}
                pet={pet}
                facing="left"
                animClass={getDefenderAnim(i)}
              />
            ))}
            {faintedDefenders.map(({ pet, animClass }, i) => (
              <PetCard key={`faint-d-${i}`} pet={pet} facing="left" animClass={animClass} />
            ))}
          </div>
        </div>
      </div>

      {/* Step description */}
      <p className="text-sm text-zinc-500 dark:text-zinc-400 h-6">
        {currentStep.description}
      </p>

      {/* Result */}
      {done && (
        <div className="text-center">
          {gameWon || gameLost ? (
            <>
              {gameWon ? (
                <p className="text-4xl font-bold text-yellow-500">You Won!</p>
              ) : (
                <>
                  <p className="text-4xl font-bold text-red-500">You Lose!</p>
                  {finalTeam.length > 0 && (
                    <>
                      <p className="mt-4 mb-2 text-xs text-zinc-400 uppercase tracking-wide">Final Team</p>
                      <div aria-label="Final team" className="flex flex-row-reverse justify-center gap-2">
                        {finalTeam.map((pet, i) => (
                          <PetCard key={i} pet={pet} facing="right" animClass="" />
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}
              <div className="mt-4 flex justify-center gap-3">
                <button
                  onClick={() => router.push("/")}
                  className="px-6 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
                >
                  Back to Menu
                </button>
                <form action={startGame}>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-colors"
                  >
                    Play Again
                  </button>
                </form>
              </div>
            </>
          ) : (
            <>
              <p className={`text-4xl font-bold ${resultColor}`}>{battleData.result}</p>
              <button
                onClick={onBackToShop}
                className="mt-4 px-6 py-2 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-colors"
              >
                Back to Shop
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function PetCard({
  pet,
  facing,
  animClass,
}: {
  pet: PetData;
  facing: "left" | "right";
  animClass: string;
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
        <Tooltip
          text={getTeamPetTooltipText(pet)}
        >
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
          className="absolute top-1 right-1 w-4 h-4"
        >
          <Image src={FOOD_SPRITES[pet.perk.name]} alt={pet.perk.name} fill className="object-contain" />
        </Tooltip>
      )}
    </div>
  );
}
