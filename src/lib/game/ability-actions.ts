import {
  AbilityContext,
  type FoodType,
  type PetData,
  type SummonOptions,
  Trigger,
} from "@/lib/types";
import { stockFood, type StockFoodOptions } from "@/lib/game/shop";
import { DOES_NOT_DECAY, isDefensivePerk } from "@/lib/game/perk";
import { PetInstance } from "@/lib/game/pet";
import { fireTrigger } from "@/lib/game/shop-ability";

// Ability contexts carry only data; these classes are what an ability
// instantiates from its context when it needs to act on that data.

export class BattleActions {
  constructor(private readonly ctx: AbilityContext) {}

  // The only way ability damage is dealt. Garlic/Melon/Coconut reduce it;
  // returns the actual damage dealt. In battle, a pet that loses health is
  // queued to fire its "hurt" ability once this ability finishes.
  // TODO - Ability damage in the shop (e.g. a Pilled Badger hitting Camel)
  // doesn't fire hurt abilities yet.
  dealAbilityDamage(target: PetData, damage: number): number {
    if (!this.ctx.inShop && target.health <= 0) return 0;

    const perk = target.perk;
    if (isDefensivePerk(perk) && perk.blocksAbilityDamage) {
      damage = perk.blocksAllDamage
        ? 0
        : Math.max(damage - perk.blocksFor, perk.minimumDamageTaken);
      if (perk.usesRemaining !== DOES_NOT_DECAY) perk.usesRemaining -= 1;
      if (perk.usesRemaining === 0) target.perk = null;
    }

    target.health -= damage;
    if (!this.ctx.inShop && damage > 0) this.ctx.hurtPets.push(target);
    return damage;
  }

  // Queues a summon; whatever fired the ability places it afterwards.
  summon(pet: PetData, afterIndex: number, options: SummonOptions = {}): void {
    this.ctx.summonRequests.push({ ...options, pet, afterIndex });
  }

  friendAteFood = (fedPet: PetInstance) =>
    fireTrigger(Trigger.friend_ate_food, {
      team: this.ctx.team,
    });
}

export class ShopActions {
  constructor(private readonly ctx: AbilityContext) {}

  goldGain(amount: number) {
    if (!this.ctx.gold) throw new Error("Gold not defined");
    this.ctx.gold.delta += amount;
  };

  // Adds a food to the shop without removing any (beyond making room).
  // `discount` is the gold knocked off the food's price; `multiplier` scales
  // its attack/health.
  stockShopFood(food: FoodType, options?: StockFoodOptions): void {
    if (!this.ctx.shop) throw new Error("Shop not defined");
    if (!this.ctx.justStocked) throw new Error("justStocked not defined");
    stockFood(this.ctx.shop, food, this.ctx.justStocked, options);
  }

  // Empties the food shop, frozen items included, then stocks `foods`.
  replaceShopFood(foods: FoodType[]): void {
    if (!this.ctx.shop) throw new Error("Shop not defined");
    this.ctx.shop.shopFoods = [];
    for (const food of foods) this.stockShopFood(food);
  }
}
