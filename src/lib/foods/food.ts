import {
  type FoodType,
  type StaticPet,
  Trigger,
} from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";
import { ChangeRequest, ProcessChange } from "@/lib/pets/ability";

// Applies a bought food to the board. Foods with their own `applyEffect`
// (Pill, ...) handle themselves; everything else gives each targeted pet its
// attack/health bonus and, if it's a perk, the perk.
export function applyFoodEffect(
  food: FoodType,
  board: Board,
  index: number | undefined,
  petRegistry: Record<string, StaticPet>,
  // The shop item's own multiplier (ShopFood.multiplier).
): Board {
  if (food.effect == undefined) return board;
  board.canFeed(food, index);

  const eventHandler = new EventHandler(board, {
    team: board,
    bought: { food, multiplier: 1 },
  });
  eventHandler.activateAllFor(Trigger.food_buy);

  const shouldSkipMaxXp = (food.effect?.xp ?? 0) > 0;
  const targets = food.targeting?.random
    ? board.getNLocated(food.targeting.random, { skipMaxXp: shouldSkipMaxXp })
    : [LocatedPet.fromIndex(board, index!)];

  const ctx = eventHandler.getCtx();

  // Both multipliers default to zero, but because we're adding them, we have to decrement
  const multiplier =
    (ctx.bought?.multiplier ?? 1) + (food.effect.stats?.multiplier ?? 1) - 1;
  const changeRequest = {
    ...food.effect,
    stats: food.effect.stats ? { ...food.effect.stats, multiplier } : undefined,
  }

  new ProcessChange(
    changeRequest as ChangeRequest,
    targets.map((target) => target.pet),
    ctx
  );
  eventHandler.fireAllStoredTriggers();

  return board;
}

export const isFoodTargeted = (food: FoodType) => !food.targeting;
export const givesXP = (food: FoodType) => food.effect?.xp && food.effect.xp > 0;
export const givesStats = (food: FoodType) =>
  food.effect?.stats &&
  (food.effect.stats.value[0] > 0 || food.effect.stats.value[1] > 0);
