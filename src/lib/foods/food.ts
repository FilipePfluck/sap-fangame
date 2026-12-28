import {
  type FoodType,
  type StaticPet,
  Trigger,
} from "@/lib/types";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";
import { ProcessChange } from "@/lib/pets/ability";

// Applies a bought food to the board. Foods with their own `applyEffect`
// (Pill, ...) handle themselves; everything else gives each targeted pet its
// attack/health bonus and, if it's a perk, the perk.
export function applyFoodEffect(
  food: FoodType,
  board: Board,
  index: number | undefined,
  petRegistry: Record<string, StaticPet>,
  // The shop item's own multiplier (ShopFood.multiplier).
  multiplier = 1
): Board {
  board.canFeed(food, index);

  const bought = { food, quantity: 1, multiplier };
  const eventHandler = new EventHandler(board, { bought: { food: bought } });
  eventHandler.activateAllFor(Trigger.food_buy);

  const shouldSkipMaxXp = (food.effect?.xp ?? 0) > 0;
  const targets = food.targeting?.random
    ? board.getNLocated(food.targeting.random, { skipMaxXp: shouldSkipMaxXp })
    : [LocatedPet.fromIndex(board, index!)];

  if (!bought.food.skipsFriendAteFood)
    eventHandler.activateFor(Trigger.ate_food, targets);

  new ProcessChange(food.effect, targets, { team: board });

  return board;
}

export const isFoodTargeted = (food: FoodType) => !food.targeting;
export const givesXP = (food: FoodType) => food.effect?.xp && food.effect.xp > 0;
