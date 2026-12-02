import { LocatedPair } from "@/lib/game/event-handler";

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function pickN<T>(arr: T[], n: number): T[] {
  if (n >= arr.length) return [...arr];
  const result: T[] = [];
  const remaining = [...arr];
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(Math.random() * remaining.length);
    result.push(remaining[idx]);
    remaining.splice(idx, 1);
  }
  return result;
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Orders entries by descending attack (highest fires first). Ties are broken
// randomly rather than by original array position — shuffle first, then a
// stable sort keeps that random order for equal-attack entries.
export function orderByAttack<T>(entries: T[], getAttack: (entry: T) => number): T[] {
  if (entries.length < 2) return entries;
  return shuffle(entries).sort((a, b) => getAttack(b) - getAttack(a));
}

// Re-sorts by attack before each pick, so the order reflects stat changes.
export function* byCurrentAttack<T>(
  entries: T[],
  getAttack: (entry: T) => number
): Generator<T> {
  const remaining = [...entries];
  while (remaining.length > 0) {
    const next = orderByAttack(remaining, getAttack)[0];
    remaining.splice(remaining.indexOf(next), 1);
    yield next;
  }
}

export const sortAscending = (a: number, b: number) => a - b;
export const sortAscendingPair = (a: LocatedPair, b: LocatedPair) =>
  sortAscending(a.activated.pet.getAttack(), b.activated.pet.getAttack());
