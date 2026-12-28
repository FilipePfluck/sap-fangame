import { AbilityContext, type FoodType } from "@/lib/types";
import { stockFood, type StockFoodOptions } from "@/lib/game/shop";

export class ShopActions {
  constructor(private readonly ctx: Partial<AbilityContext>) {}

  // Adds a food to the shop without removing any (beyond making room).
  // `discount` is the gold knocked off the food's price; `multiplier` scales
  // its attack/health.
  stockShopFood(food: FoodType, options?: StockFoodOptions): void {
    if (!this.ctx.shop) throw new Error("Shop not defined");
    this.ctx.justStocked = this.ctx.justStocked ?? new Set<object>();
    stockFood(this.ctx.shop, food, this.ctx.justStocked, options);
  }

  // Empties the food shop, frozen items included, then stocks `foods`.
  replaceShopFood(foods: FoodType[]): void {
    if (!this.ctx.shop) throw new Error("Shop not defined");
    this.ctx.shop.shopFoods = [];
    for (const food of foods) this.stockShopFood(food);
  }
}
