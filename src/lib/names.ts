import { z } from "zod";
import { MAX_NAME_LENGTH, MIN_NAME_LENGTH, RESERVED_PLAYER_NAMES } from "@/lib/rules";

const EMAIL = /^\S+@\S+\.\S+$/;

// What a player may be called. Opponents see it, so it can't be an email.
// The unique_player_names migration applies the same rules to older accounts.
export const PlayerNameSchema = z
  .string()
  .transform((name) => name.trim().replace(/\s+/g, " "))
  .pipe(
    z
      .string()
      .min(MIN_NAME_LENGTH, `Name must be at least ${MIN_NAME_LENGTH} characters.`)
      .max(MAX_NAME_LENGTH, `Name must be at most ${MAX_NAME_LENGTH} characters.`)
      .refine((name) => !EMAIL.test(name), "Opponents see your name, so it can't be an email.")
      .refine((name) => !RESERVED_PLAYER_NAMES.includes(getNameKey(name)), "That name can't be used.")
  );

// User.nameKey: two names are the same if they differ only in capitals.
export function getNameKey(name: string): string {
  return name.toLowerCase();
}
