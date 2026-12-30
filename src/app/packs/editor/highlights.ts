// Pink, like the WILD badge, for what makes the pack WILD.
export function wildClass(isWildReason: boolean): string {
  return isWildReason ? "font-bold text-pink-600 dark:text-pink-400" : "";
}

// Red for what makes the pack invalid.
export function invalidClass(isInvalidReason: boolean): string {
  return isInvalidReason ? "font-bold text-red-600 dark:text-red-400" : "";
}

export enum ItemHighlight {
  None,
  Selected,
  // In the pack and one of the reasons it's WILD.
  Wild,
  // In the pack and one of the reasons it's invalid.
  Invalid,
}

export const ITEM_HIGHLIGHT_CLASSES: Readonly<Record<ItemHighlight, string>> = {
  [ItemHighlight.None]: "border-transparent",
  [ItemHighlight.Selected]: "border-green-600 bg-green-100 dark:bg-green-900",
  [ItemHighlight.Wild]: "border-pink-500 bg-pink-100 dark:bg-pink-900",
  [ItemHighlight.Invalid]: "border-red-600 bg-red-100 dark:bg-red-900",
};
