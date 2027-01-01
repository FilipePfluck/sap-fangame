"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { GameStatus } from "@prisma/client";
import type { BattleStep, PetData } from "@/lib/types";
import { startGame } from "@/app/actions/game";
import FinalBoard from "./FinalBoard";
import PetCard from "./PetCard";

type BattleData = {
  opponentTeam: PetData[];
  opponentName: string | null;
  result: "WIN" | "DRAW" | "LOSS";
  steps: BattleStep[];
};

type BattleViewProps = {
  battleData: BattleData;
  // After this battle.
  gameStatus: GameStatus;
  onBackToShop: () => void;
};

type AnimatingPet = { pet: PetData; animClass: string };

export default function BattleView({ battleData, gameStatus, onBackToShop }: BattleViewProps) {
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
          {gameStatus !== "ACTIVE" ? (
            <>
              <p className={`text-4xl font-bold ${gameStatus === "WON" ? "text-yellow-500" : "text-red-500"}`}>
                {gameStatus === "WON" ? "You Won!" : "You Lose!"}
              </p>
              <FinalBoard team={battleData.steps[0].attackerTeam} />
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
