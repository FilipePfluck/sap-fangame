import type { ApiBoard, StaticPet } from "@/lib/types";
import { PetInstance, createPet } from "@/lib/pets/pet";

// Whether a pet bought from the shop could merge into one on the team.
export function canMergeIntoTeam(shopPet: StaticPet, team: ApiBoard): boolean {
  const bought = new PetInstance(createPet(shopPet));
  return team.some((pet) => pet !== null && PetInstance.getMergeError(new PetInstance(pet), bought) === "");
}
