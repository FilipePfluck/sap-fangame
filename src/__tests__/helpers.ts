import { PET_REGISTRY } from "@/lib/pets";
import { getMinimumXpFor } from "@/lib/game/board";
import {
  Ability,
  PetData,
  ShopState,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { PetInstance } from "@/lib/pets/pet";

export const EMPTY_SHOP: Readonly<ShopState> = { shopPets: [], shopFoods: [] };

export function pet(petData: Partial<PetData> & { level?: number } = {}): PetData {
  const data = structuredClone(petData);
  const level = data.level ?? 1;
  return {
    type: data.type ?? "Sloth",
    attack: data.attack ?? 1,
    health: data.health ?? 1,
    maxAttack: data.maxAttack ?? 50,
    maxHealth: data.maxHealth ?? 50,
    sellValue: data.sellValue ?? 1,
    tempAttack: data.tempAttack ?? 0,
    tempHealth: data.tempHealth ?? 0,
    perk: data.perk ?? null,
    xp: data.xp ?? getMinimumXpFor(level),
    abilityActivationsThisTurn: data.abilityActivationsThisTurn ?? {} as Record<Trigger, number>,
  };
}

export function petInstance(petData: Partial<PetData> = {}): PetInstance {
  return new PetInstance(pet(petData));
}

export function staticPet(
  name: string,
  ability: Ability,
  { tier, description } = { tier: 1, description: "" }
): StaticPet {
  return {
    name,
    sprite: "/sap/sloth.webp",
    tier,
    baseAttack: 1,
    baseHealth: 1,
    isToken: false,
    abilities: new Map([[ability.trigger, ability]]),
    description,
  };
}

export function registryWith(...pets: StaticPet[]): Record<string, StaticPet> {
  return {
    ...PET_REGISTRY,
    ...Object.fromEntries(pets.map((p) => [p.name, p])),
  };
}

export function makeShop(
  petType: string[] = [],
  foodTypes: string[] = []
): ShopState {
  return {
    shopPets: petType.map((t) => ({ type: t, frozen: false })),
    shopFoods: foodTypes.map((t) => ({ type: t, frozen: false })),
  };
}
