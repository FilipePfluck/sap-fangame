import { MAX_PET_LEVEL } from "@/lib/rules";
import { PetInstance } from "@/lib/pets/pet";


// TODO - Deprecate
export function mergeError(a: PetInstance, b: PetInstance): string | null {
  if (a.getType() !== b.getType()) return "Pets must be the same type to merge";
  if (a.getLevel() == MAX_PET_LEVEL || b.getLevel() == MAX_PET_LEVEL) {
    return "Pet has reached max experience";
  }
  return null;
}
