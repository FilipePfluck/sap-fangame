import {
  BoughtFood,
  type FoodType,
  type StaticPet,
  Trigger,
} from "@/lib/types";
import { MAX_PET_LEVEL } from "@/lib/rules";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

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

  const bought: BoughtFood = { type: food, multiplier };
  new EventHandler(board, { bought: { food: bought } }).activateAllFor(
    Trigger.food_buy
  );
  const skipMaxXp =
    !!bought.type.effect?.experience && bought.type.effect.experience > 0;

  const targets = food.targeting?.random
    ? board.getNLocated(food.targeting.random, { skipMaxXp })
    : [LocatedPet.fromIndex(board, index!)];

  if (!bought.type.skipsFriendAteFood)
    new EventHandler(board, { bought: { food: bought } }).activateFor(
      Trigger.ate_food,
      targets
    );

  if (bought.type.effect) {
    for (const fed of targets) {
      const effect = bought.type.effect;
      const stats = [
        effect.attack * bought.multiplier,
        effect.health * bought.multiplier,
      ];
      if (effect.temporary) fed.pet.addTempStats(stats);
      else fed.pet.addStats(stats);

      if (fed.pet.getLevel() < MAX_PET_LEVEL)
        fed.pet.addXp(bought.type.effect.experience);
    }
  }

  if (bought.type.perk)
    for (const fed of targets) fed.pet.setPerk(bought.type.perk);

  if (food.applyEffect)
    food.applyEffect({
      team: board,
      targets: index != undefined ? [board.get(index)!] : [],
    });
  
  return board;
}

export const isFoodTargeted = (food: FoodType) => !food.targeting;
export const givesXP = (food: FoodType) =>
  food.effect?.experience && food.effect.experience > 0;