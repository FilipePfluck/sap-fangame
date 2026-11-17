import {
  Trigger,
  type FoodType,
  type PetData,
  type StaticPet,
  type ApiBoard,
  AbilityContext,
  BoughtFood,
} from "@/lib/types";
import { orderByAttack, pickN } from "@/lib/utils/random";
import { grantExperience } from "@/lib/game/merge";
import { MAX_PET_EXPERIENCE, MAX_PET_LEVEL } from "@/lib/game/rules";
import { Board } from "@/lib/game/board";
import { PetInstance } from "@/lib/game/pet";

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
  const bought = {
    type: food,
    multiplier,
    fed: [],
  } as BoughtFood;
  // TODO - Update fireTrigger to not mutate the existing ctx directly for consistency
  fireTrigger(Trigger.food_bought, { team: board, bought: { food: bought } });
  bought.fed = pickTargets(bought, board, index);

  if (!bought.type.skipsFriendAteFood) {
    fireTrigger(Trigger.friend_ate_food, {
      team: board,
      bought: { food: bought },
    });
  }

  if (bought.type.effect) {
    for (const fed of bought.fed) {
      const effect = bought.type.effect;
      const stats = [
        effect.attack * bought.multiplier,
        effect.health * bought.multiplier,
      ];
      if (effect.temporary) fed.addTempStats(stats);
      else fed.addTempStats(stats);

      fed.addXp(bought.type.effect.experience);
    }
  }

  if (bought.type.perk)
    for (const fed of bought.fed) fed.setPerk(bought.type.perk);

  if (food.applyEffect) board = food.applyEffect({ board, index, petRegistry });

  return board;
}

// Why `food` can't be fed right now, or null if it can. Shared by the buy
// route and the client so the two can't disagree.
export function feedError(
  food: FoodType,
  board: Board,
  index?: number
): string | null {
  if (isFoodTargeted(food)) {
    const target = index == undefined ? null : board.getByIndex(index);
    if (!target) return "Select a pet to feed";
    if (isMaxXP(target) && givesXP(food)) return "Pet has reached max experience";
  }
  return board.getLiving().length > 0 ? null : "No pets to feed";
}

export function fireTrigger(trigger: Trigger, ctx: Partial<AbilityContext>) {
  if (ctx.team == undefined) throw new Error("Board not found");
  const petReference = ctx.team.getAbilityFor(trigger);

  for (const { pet } of orderByAttack(petReference, (job) =>
    job.pet.getAttack()
  )) {
    const fullCtx = {
      ...ctx,
      self: pet,
      level: pet.getLevel(),
    } as AbilityContext;
    pet.getAbilities().get(trigger)?.fn(fullCtx);
  }
}

// Board positions the food acts on: the chosen one, or a random selection of
// occupied positions (all of them if there are fewer than asked for).
function pickTargets(
  boughtFood: BoughtFood,
  board: Board,
  boardPosition: number | undefined
): PetInstance[] {
  if (!boughtFood.type.targeting) {
    if (boardPosition == undefined) return [];
    const target = board.getByIndex(boardPosition);
    return target ? [target] : [];
  }

  let occupied = board.getLiving();
  if (givesXP(boughtFood.type))
    occupied = occupied.filter((p) => p.getLevel() < MAX_PET_LEVEL);
  return pickN(occupied, boughtFood.type.targeting.random);
}

export const isFoodTargeted = (food: FoodType) => !food.targeting;
const isMaxXP = (pet: PetInstance) => pet.getLevel() >= MAX_PET_LEVEL;
const givesXP = (food: FoodType) =>
  food.effect?.experience && food.effect.experience > 0;