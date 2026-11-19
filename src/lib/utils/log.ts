export enum LOG_LEVEL {
  NONE,
  WARNING,
  STANDARD,
  VERBOSE,
  VERY_VERBOSE,
}
export const LOGGING: LOG_LEVEL = LOG_LEVEL.VERBOSE;

export function logFor(level: LOG_LEVEL, msg: string) {
  if (LOGGING >= level) console.log(msg);
}