"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { SUPER_TAG_DISPLAY } from "@/lib/tags";
import { Ant, PET_BY_ID } from "@/lib/pets";
import type { SerializedPack } from "@/lib/types";
import { NON_TOKEN_FOODS, NON_TOKEN_PETS, Pack } from "@/lib/game/pack";
import { MAX_SUPER_TAGS_PER_PACK } from "@/lib/rules";
import PackViewer from "@/app/arena/[gameId]/PackViewer";
import Tooltip from "@/app/arena/[gameId]/Tooltip";
import PackFilterBar from "../PackFilterBar/PackFilterBar";
import { NO_PACK_FILTER, filterPack, type PackFilter } from "../PackFilterBar/packFilter";
import { BUTTON_CLASS } from "../styles";
import { invalidClass, wildClass } from "./highlights";
import SettingsModal from "./SettingsModal";
import TierSection from "./TierSection";

const NEW_PACK: SerializedPack = { name: "My Pack", icon: Ant.id, pets: [], foods: [], isValid: false };

// Moves `movedId` to where `targetId` is, shifting the IDs between them.
function moveId(ids: readonly number[], movedId: number, targetId: number): number[] {
  const movedIds = ids.filter((id) => id !== movedId);
  movedIds.splice(ids.indexOf(targetId), 0, movedId);
  return movedIds;
}

// Adds `id`, or removes it if it's already there.
function toggleId(ids: readonly number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id];
}

export default function PackEditor() {
  const [serializedPack, setSerializedPack] = useState(NEW_PACK);
  const [filter, setFilter] = useState<PackFilter>(NO_PACK_FILTER);
  const [packViewerOpen, setPackViewerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const pack = useMemo(() => Pack.fromSerialized(serializedPack), [serializedPack]);
  const { superTags, tierBreakdown } = pack.tagOverview();
  const shownPets = filterPack(NON_TOKEN_PETS, filter);
  const shownFoods = filterPack(NON_TOKEN_FOODS, filter);
  const iconPet = PET_BY_ID[pack.data.icon];
  const isWild = pack.isWild();

  return (
    <div className="flex flex-col gap-4">
      <PackFilterBar filter={filter} onFilterChange={setFilter}>
        <Tooltip text="View pack">
          <button onClick={() => setPackViewerOpen(true)} aria-label="View pack" className={`px-3 py-1 ${BUTTON_CLASS}`}>
            🐾
          </button>
        </Tooltip>
        <Tooltip text="Pack settings">
          <button onClick={() => setSettingsOpen(true)} aria-label="Pack settings" className={`px-3 py-1 ${BUTTON_CLASS}`}>
            🔧
          </button>
        </Tooltip>
      </PackFilterBar>

      <div className="flex flex-wrap items-center gap-3">
        {/* An imported code can name a token or unknown pet. */}
        <div
          aria-label="Pack icon"
          className={`relative w-10 h-10 rounded-lg border-2 ${
            !iconPet || iconPet.isToken ? "border-red-600" : "border-transparent"
          }`}
        >
          {iconPet && <Image src={iconPet.sprite} alt={iconPet.name} fill sizes="40px" unoptimized className="object-contain" />}
        </div>
        <span aria-label="Pack name" className={`text-lg font-medium ${invalidClass(!Pack.isAllowedName(pack.data.name))}`}>
          {pack.data.name.trim() === "" ? "(no name)" : pack.data.name}
        </span>
        <span
          aria-label="Pack status"
          className={`rounded px-2 py-0.5 text-sm font-bold ${
            isWild ? "bg-pink-500 text-white" : "bg-zinc-200 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100"
          }`}
        >
          {isWild ? "WILD" : "Standard"}
        </span>
        <Tooltip text={SUPER_TAG_DISPLAY.label}>
          <span aria-label={`Super ${superTags}`} className={`flex items-center gap-1 text-sm ${wildClass(superTags > MAX_SUPER_TAGS_PER_PACK)}`}>
            <Image src={SUPER_TAG_DISPLAY.sprite} alt="" width={16} height={16} />
            {superTags} / {MAX_SUPER_TAGS_PER_PACK}
          </span>
        </Tooltip>
      </div>

      {pack.data.tier.map(({ pets, foods }, index) => {
        const tier = index + 1;
        const tierPets = shownPets.filter((pet) => pet.tier === tier);
        const tierFoods = shownFoods.filter((food) => food.tier === tier);
        // Tiers with nothing left after filtering are hidden.
        if (tierPets.length === 0 && tierFoods.length === 0) return null;
        return (
          <TierSection
            key={tier}
            tier={tier}
            tagCounts={tierBreakdown[index]}
            superTagCount={pets.reduce((total, pet) => total + pet.superTags, 0)}
            packSuperTags={superTags}
            filter={filter}
            onFilterChange={setFilter}
            pets={tierPets}
            foods={tierFoods}
            petCount={pets.length}
            foodCount={foods.length}
            selectedPetIds={serializedPack.pets}
            selectedFoodIds={serializedPack.foods}
            onTogglePet={(id) => setSerializedPack({ ...serializedPack, pets: toggleId(serializedPack.pets, id) })}
            onToggleFood={(id) => setSerializedPack({ ...serializedPack, foods: toggleId(serializedPack.foods, id) })}
          />
        );
      })}

      {settingsOpen && (
        <SettingsModal
          pack={pack}
          onRename={(name, icon) => setSerializedPack({ ...serializedPack, name, icon })}
          onImport={(importedPack) => setSerializedPack(importedPack.serialize())}
          onRandomize={() => {
            setSerializedPack(Pack.fromRandom(serializedPack).serialize());
            setSettingsOpen(false);
          }}
          onClear={() => {
            setSerializedPack({ ...serializedPack, pets: [], foods: [] });
            setSettingsOpen(false);
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {packViewerOpen && (
        <PackViewer
          pack={pack}
          onClose={() => setPackViewerOpen(false)}
          onMovePet={(movedId, targetId) =>
            setSerializedPack({ ...serializedPack, pets: moveId(serializedPack.pets, movedId, targetId) })
          }
          onMoveFood={(movedId, targetId) =>
            setSerializedPack({ ...serializedPack, foods: moveId(serializedPack.foods, movedId, targetId) })
          }
        />
      )}
    </div>
  );
}
