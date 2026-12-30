import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "fs";
import { join } from "path";
import { PET_REGISTRY } from "@/lib/pets";
import { FOOD_REGISTRY } from "@/lib/foods";
import { SUPER_TAG_DISPLAY, TAG_DISPLAY } from "@/lib/tags";
import { PACK_SOURCE_NAMES, PACK_SOURCE_SPRITES, type PackSource } from "@/app/packs/PackFilterBar/packFilter";
import { MicrowaveOven } from "@/lib/pets/BaseGame/customs/token/microwave-oven";

const spriteDir = join(process.cwd(), "public", "sap");
const onDisk = new Set(readdirSync(spriteDir));

const entries = [
  ...Object.values(PET_REGISTRY).map((p) => ({ name: p.name, sprite: p.sprite })),
  ...Object.values(FOOD_REGISTRY).map((f) => ({ name: f.name, sprite: f.sprite })),
  ...[...Object.values(TAG_DISPLAY), SUPER_TAG_DISPLAY].map((t) => ({ name: `${t.label} tag`, sprite: t.sprite })),
  ...Object.entries(PACK_SOURCE_SPRITES).map(([source, sprite]) => ({
    name: `${PACK_SOURCE_NAMES[Number(source) as PackSource]} pack`,
    sprite,
  })),
  // Toys aren't in a registry yet.
  { name: MicrowaveOven.name, sprite: MicrowaveOven.sprite },
];

describe("sprites", () => {
  it.each(entries)("$name sprite exists with exact-case path", ({ sprite }) => {
    expect(sprite.startsWith("/sap/")).toBe(true);
    // Set lookup is case-sensitive, unlike existsSync on macOS.
    expect(onDisk.has(sprite.slice("/sap/".length))).toBe(true);
  });

  // Every sprite is a 256 x 256 PNG.
  it.each(entries)("$name sprite is a 256 x 256 PNG", ({ sprite }) => {
    expect(sprite.endsWith(".png")).toBe(true);
    const bytes = readFileSync(join(process.cwd(), "public", sprite));
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    // The size is in the header (IHDR): width, then height.
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([256, 256]);
  });

  it("has no orphaned sprite files", () => {
    const used = new Set(entries.map((e) => e.sprite.slice("/sap/".length)));
    const orphans = [...onDisk].filter((f) => !used.has(f));
    expect(orphans).toEqual([]);
  });
});
