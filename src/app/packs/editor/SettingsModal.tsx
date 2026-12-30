"use client";

import { useState } from "react";
import { NON_TOKEN_PETS, Pack } from "@/lib/game/pack";
import { BUTTON_CLASS } from "../styles";

enum SettingsPanel {
  Menu,
  ChangeName,
  Export,
  Import,
}

type SettingsModalProps = {
  pack: Pack;
  onRename: (name: string, icon: number) => void;
  onImport: (pack: Pack) => void;
  onRandomize: () => void;
  onClear: () => void;
  onClose: () => void;
};

export default function SettingsModal({ pack, onRename, onImport, onRandomize, onClear, onClose }: SettingsModalProps) {
  const [panel, setPanel] = useState(SettingsPanel.Menu);
  const [copied, setCopied] = useState(false);
  const [importCode, setImportCode] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [iconSearch, setIconSearch] = useState("");
  const { name, icon } = pack.data;
  // Pets whose name matches the search, always including the current icon.
  const iconPets = NON_TOKEN_PETS.filter(
    (pet) => pet.id === icon || pet.name.toLowerCase().includes(iconSearch.trim().toLowerCase())
  );

  function exportPack() {
    setPanel(SettingsPanel.Export);
    navigator.clipboard?.writeText(pack.toCode()).then(() => setCopied(true), () => setCopied(false));
  }

  function importPack() {
    try {
      onImport(Pack.fromCode(importCode));
      onClose();
    } catch (error) {
      setImportError((error as Error).message);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pack settings"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 p-4">
        <div className="flex items-center justify-end">
          {panel !== SettingsPanel.Menu && (
            <button onClick={() => setPanel(SettingsPanel.Menu)} aria-label="Back" className="mr-auto text-zinc-600 dark:text-zinc-400">
              ←
            </button>
          )}
          <button onClick={onClose} aria-label="Close" className="font-bold leading-none text-zinc-600 dark:text-zinc-400">
            ✕
          </button>
        </div>

        {panel === SettingsPanel.Menu && (
          <>
            <button onClick={() => setPanel(SettingsPanel.ChangeName)} className={`px-4 py-2 text-left ${BUTTON_CLASS}`}>
              Change name
            </button>
            <button onClick={exportPack} className={`px-4 py-2 text-left ${BUTTON_CLASS}`}>
              Export
            </button>
            <button onClick={() => setPanel(SettingsPanel.Import)} className={`px-4 py-2 text-left ${BUTTON_CLASS}`}>
              Import
            </button>
            {/* Tags are ignored, so a random pack may be WILD. */}
            <button onClick={onRandomize} className={`px-4 py-2 text-left ${BUTTON_CLASS}`}>
              Randomize
            </button>
            <button onClick={onClear} className={`px-4 py-2 text-left ${BUTTON_CLASS}`}>
              Clear
            </button>
            {/* Packs are saved from PR 3. */}
            <button disabled className={`px-4 py-2 text-left disabled:opacity-60 ${BUTTON_CLASS}`}>
              Delete
            </button>
          </>
        )}

        {panel === SettingsPanel.ChangeName && (
          <>
            <input
              value={name}
              onChange={(event) => onRename(event.target.value, icon)}
              aria-label="Pack name"
              className={`px-3 py-2 ${BUTTON_CLASS}`}
            />
            <input
              value={iconSearch}
              onChange={(event) => setIconSearch(event.target.value)}
              placeholder="Search icons..."
              aria-label="Search icons"
              className={`px-3 py-2 ${BUTTON_CLASS}`}
            />
            <select
              value={icon}
              onChange={(event) => onRename(name, Number(event.target.value))}
              aria-label="Pack icon"
              className={`px-3 py-2 ${BUTTON_CLASS}`}
            >
              {iconPets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.name}
                </option>
              ))}
            </select>
          </>
        )}

        {panel === SettingsPanel.Export && (
          <>
            <input readOnly value={pack.toCode()} aria-label="Pack code" className={`px-3 py-2 ${BUTTON_CLASS}`} />
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              {copied ? "Copied to the clipboard." : "Copy the code above."}
            </span>
          </>
        )}

        {panel === SettingsPanel.Import && (
          <>
            <input
              value={importCode}
              onChange={(event) => setImportCode(event.target.value)}
              placeholder="Paste a pack code"
              aria-label="Pack code"
              className={`px-3 py-2 ${BUTTON_CLASS}`}
            />
            <button onClick={importPack} className={`px-4 py-2 ${BUTTON_CLASS}`}>
              Import
            </button>
            {importError && (
              <span role="alert" className="text-sm text-red-600 dark:text-red-400">
                {importError}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
