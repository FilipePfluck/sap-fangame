import {
  AbilityContext,
  PetData,
  SelflessAbilityContext,
  ShopState,
  SourcelessAbilityContext,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { orderByAttack, sortAscending } from "@/lib/utils/random";
import { triggerEffect } from "@/lib/perks";
import { addLevelUpReward } from "@/lib/game/shop";
import { isAbilityPerk } from "@/lib/perks/perk";
import { Board } from "@/lib/game/board";
import { BattleResult } from "@/lib/game/battle";
import { EMPTY_SHOP } from "@/__tests__/helpers";
import { LocatedPet } from "@/lib/pets/locatedPet";

export type ShopAbilityResult = {
  board: (PetData | null)[];
  shop: ShopState;
  goldDelta: number;
};

function cloneShop(shop: ShopState): ShopState {
  return {
    pets: shop.pets.map((p) => ({ ...p })),
    foods: shop.foods.map((f) => ({ ...f })),
  };
}

export type LevelUpOptions = {
  rewardTier: number;
  rewardPool: StaticPet[];
  petRegistry: Record<string, StaticPet>;
  // False when merging two level-2 pets; defaults to true.
  earnsReward?: boolean;
};

export function resolveLevelUp(
  ctx: AbilityContext,
  { rewardTier, rewardPool, earnsReward = true }: LevelUpOptions
) {
  // Reference the previous level for level-up abilities
  ctx.level -= 1;
  fireTrigger(Trigger.level_up, ctx);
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

export function fireTrigger(trigger: Trigger, ctx: SelflessAbilityContext | SourcelessAbilityContext) {
  if (ctx.team == undefined) throw new Error("Expected team to be defined");
  const locatedPets = ctx.team.getAbilityFor(trigger);

  for (const job of orderByAttack(locatedPets, (job) =>
    job.pet.getAttack()
  )) {
    ctx.self = job;
    ctx.level = job.pet.getLevel();

    if (
      !abilityDoesNotFireForSource(ctx as AbilityContext) &&
      firesForAbilityRelation(trigger, ctx as AbilityContext)
    ) {
      job.pet
        .getAbilities()
        .get(trigger)
        ?.fn(ctx as AbilityContext);
    }
  }
}

function abilityDoesNotFireForSource(ctx: AbilityContext) {
  if (ctx.self == undefined || ctx.source == undefined) return false;
  const doesNotActivateFor = ctx.self.pet.getStatic().doesNotActivate;
  if (doesNotActivateFor == undefined) return false;

  return doesNotActivateFor.includes(ctx.source.pet.getType());
}

function firesForAbilityRelation(trigger: Trigger, ctx: AbilityContext) {
  if (!ctx.source) return true;
  return ctx.self.isActivatedBy(trigger, ctx.source)
}