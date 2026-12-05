import {
  AbilityContext,
  PetData,
  ShopState,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { addLevelUpReward } from "@/lib/game/shop";
import { EMPTY_SHOP } from "@/__tests__/helpers";
import { EventHandler } from "@/lib/game/eventHandler";

export type ShopAbilityResult = {
  board: (PetData | null)[];
  shop: ShopState;
  goldDelta: number;
};

export type LevelUpOptions = {
  rewardTier: number;
  rewardPool: StaticPet[];
  petRegistry: Record<string, StaticPet>;
  // False when merging two level-2 pets; defaults to true.
  earnsReward?: boolean;
};

// TODO - This likely shouldn't exist anymore due to level-ups being logged automatically and resolved by resolveStoredTriggers
// This currently activates the slot manually with the ability level_up
export function resolveLevelUp(
  ctx: AbilityContext,
  { rewardTier, rewardPool, earnsReward = true }: LevelUpOptions
) {
  new EventHandler(ctx.team, ctx).activateFor(Trigger.level_up, [ctx.source])

  ctx.shop = ctx.shop ?? EMPTY_SHOP;
  if (earnsReward) ctx.shop = addLevelUpReward(ctx.shop, rewardTier, rewardPool);
}

// Resolves every pet that leveled up from experience between `before` and
// `after` (food, Flounder), matching pets by board position.
// TODO - Move this to be on PetInstance as part of "leveling" and logged, rather than handled in this odd manner
export function resolveExperienceLevelUps(
  before: (PetData | null)[],
  after: (PetData | null)[],
  shop: ShopState,
  options: LevelUpOptions
): ShopAbilityResult {
  let result: ShopAbilityResult = { board: [...after], shop, goldDelta: 0 };
  for (let i = 0; i < after.length; i++) {
    const oldLevel = before[i]?.level;
    const pet = result.board[i];
    if (!pet || oldLevel === undefined || pet.level <= oldLevel) continue;

    const leveled = resolveLevelUp(result.board, result.shop, i, oldLevel, options);
    result = { ...leveled, goldDelta: result.goldDelta + leveled.goldDelta };
  }
  return result;
}

