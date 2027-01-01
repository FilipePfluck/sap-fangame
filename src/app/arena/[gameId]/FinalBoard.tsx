import type { PetData } from "@/lib/types";
import PetCard from "./PetCard";

// The team as it went into the run's last battle.
export default function FinalBoard({ team }: { team: PetData[] }) {
  if (team.length === 0) return null;
  return (
    <>
      <p className="mt-4 mb-2 text-xs text-zinc-400 uppercase tracking-wide">Final Team</p>
      <div aria-label="Final team" className="flex flex-row-reverse justify-center gap-2">
        {team.map((pet, i) => (
          <PetCard key={i} pet={pet} facing="right" />
        ))}
      </div>
    </>
  );
}
