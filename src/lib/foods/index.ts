export { Apple } from "./tier 1/apple";
export { BetterApple } from "./tier 1/better-apple";
export { BestApple } from "./tier 1/best-apple";
export { Milk } from "./tier 1/milk";
export { BetterMilk } from "./tier 1/better-milk";
export { BestMilk } from "./tier 1/best-milk";
export { Honey } from "./tier 1/honey";
export { BreadCrumbs } from "./tier 1/bread-crumbs";
export { Pill } from "./tier 2/pill";
export { Garlic } from "./tier 3/garlic";
export { Bread } from "./tier 4/bread";
export { Sushi } from "./tier 5/sushi";
export { Melon } from "./tier 6/melon";
export { Peanut } from "./tier 7/peanut";
export { Coconut } from "./tier 7/coconut";
export { Cupcake } from "./tier 3/cupcake";
export { Chili } from "./tier 5/chili";

import type { FoodType } from "@/lib/types";
import { Cupcake } from "@/lib/foods/tier 3/cupcake";
import { CannedFood } from "@/lib/foods/tier 4/canned-food";
import { Pear } from "@/lib/foods/tier 4/pear";
import { SaladBowl } from "@/lib/foods/tier 3/salad-bowl";
import { Chili } from "@/lib/foods/tier 5/chili";
import { Chocolate } from "@/lib/foods/tier 5/chocolate";
import { Steak } from "@/lib/foods/tier 6/steak";
import { Mushroom } from "@/lib/foods/tier 6/mushroom";
import { Pizza } from "@/lib/foods/tier 6/pizza";
import { Cake } from "@/lib/foods/tier 3/cake";
import { BreadCrumbs } from "@/lib/foods/tier 1/bread-crumbs";
import { Apple } from "@/lib/foods/tier 1/apple";
import { BetterApple } from "@/lib/foods/tier 1/better-apple";
import { BestApple } from "@/lib/foods/tier 1/best-apple";
import { Milk } from "@/lib/foods/tier 1/milk";
import { BetterMilk } from "@/lib/foods/tier 1/better-milk";
import { BestMilk } from "@/lib/foods/tier 1/best-milk";
import { Honey } from "@/lib/foods/tier 1/honey";
import { Pill } from "@/lib/foods/tier 2/pill";
import { MeatBone } from "@/lib/foods/tier 2/meat-bone";
import { Garlic } from "@/lib/foods/tier 3/garlic";
import { Bread } from "@/lib/foods/tier 4/bread";
import { Sushi } from "@/lib/foods/tier 5/sushi";
import { Melon } from "@/lib/foods/tier 6/melon";
import { Peanut } from "@/lib/foods/tier 7/peanut";
import { Coconut } from "@/lib/foods/tier 7/coconut";

// TODO - Move token foods (apples, milks, Coconut) to their own registry: they
// come from pet abilities, not the shop, which will matter for pack building.
export const TURTLE_PACK_FOODS: FoodType[] = [
  BreadCrumbs,
  Apple,
  BetterApple,
  BestApple,
  Milk,
  BetterMilk,
  BestMilk,
  Honey,
  Pill,
  MeatBone,
  Cupcake,
  Garlic,
  SaladBowl,
  Cake,
  Bread,
  CannedFood,
  Pear,
  Sushi,
  Chili,
  Chocolate,
  Melon,
  Steak,
  Mushroom,
  Pizza,
  Peanut,
  Coconut,
];

export const FOOD_REGISTRY: Record<string, FoodType> = Object.fromEntries(
  TURTLE_PACK_FOODS.map((f) => [f.name, f])
);

export const SHOP_FOOD_POOL: FoodType[] = TURTLE_PACK_FOODS.filter(
  (f) => !f.isToken
);

export function getFoodTooltipText(food: FoodType | undefined): string {
  return food ? `${food.name}\n${food.description}` : "";
}

// Read from the registry, not the pet: saved pets keep the perk text from when
// they got it.
export function getPerkTooltipText(perkName: string): string {
  const food = FOOD_REGISTRY[perkName];
  return food?.perk ? `${food.perk.name}\n${food.perk.description}` : "";
}
