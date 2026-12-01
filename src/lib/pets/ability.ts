import { AbilityContext, AbilityRelation, DamageType, FoodType, StaticPet, Team, Trigger, } from "@/lib/types";
import { PetInstance } from "@/lib/pets/pet";
import { SummonReference } from "@/lib/game/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { ShopActions } from "@/lib/game/ability-actions";
import { LOG_LEVEL, logFor } from "@/lib/utils/log";
import { AbilityPerk, BasePerkType, DefensivePerk, OffensivePerk, } from "@/lib/perks/perk";

export type Ability = {
  trigger: Trigger;
  // Which team and related pets should activate the ability
  // Ex: Hedgehog (team: player, relation: self) - Activates when it itself faints
  // Ex: Turkey (team: player, relation: friend) - Activates on another pet summoning
  // Ex: Kangaroo (team: player, relation: ahead) - Activates on another pet summoning
  relation: AbilityRelation;
  fn: (ctx: AbilityContext) => AbilityResponse;
};
export type AbilityResponse = {
  source: LocatedPet;
  targets: PetInstance[];
  change: ChangeRequest;
};

export type ChangeRequest = {
  damage?: {
    value: number;
    type?: DamageType;
  };
  reduce?: {
    value: number;
    type: "FLAT" | "PERCENTAGE";
    stat: "ATTACK" | "HEALTH";
  };
  // TODO - Consider making all pets activate on a modulus, but default modulus is 1
  progress?: {
    current: number;
    required: number;
  };
  stats?: {
    value: number[];
    temporary?: boolean;
  };
  xp?: number;
  transform?: {
    into: StaticPet;
    options: TransformPreserve;
  };
  shop?: {
    stocked?: {
      pet?: StaticPet;
      food?: FoodType;
      replaced?: boolean;
      quantity?: number;
      discount?: number;
    };
    multiplier?: number;
    discount?: {
      value: number;
      pet?: boolean;
      food?: boolean;
    };
    gaveGold?: number;
    stats?: {
      value: number[];
      for: "All" | "Current" | "Tier";
    };
  };
  perk?: {
    type: BasePerkType | OffensivePerk | DefensivePerk | AbilityPerk;
    replace?: boolean;
  };
  queuedSummon?: {
    team: Team;
    reference: SummonReference;
    quantity?: number;
  };
};

export type TransformPreserve = {
  // Maintains original stats if true, uses new pet's stats if false
  stats?: boolean;
  // Maintains original perk if true, replaces it with new pet's perks if false
  perk?: boolean;
  // Maintains original level if true, reduces to level 1 if false
  level?: boolean;
  // Maintains original xp if true, reduces to nearest level if false
  experience?: boolean;
};

export const NO_CHANGE_ABILITY = {} as ChangeRequest;

export function GET_EMPTY_ABILITY_RESPONSE(
  source: LocatedPet
): AbilityResponse {
  return {
    source,
    targets: [],
    change: NO_CHANGE_ABILITY,
  };
}

// Used to process abilities in a consistent manner using data
export class ProcessChange {
  response: AbilityResponse;
  private readonly ctx: AbilityContext;
  private readonly targets: PetInstance[];
  private change: ChangeRequest;

  constructor(ctx: AbilityContext, targets: PetInstance[], change: ChangeRequest) {
    this.ctx = ctx;
    this.targets = targets;
    this.change = change;

    this.response = {
      source: ctx.self,
      targets: targets.map((p) => p.clone()),
      change,
    };

    this.process();
  }

  private process() {
    for (const target of this.targets) {
      this.processTransform(target);
      this.processDamage(target);
      this.processReduce(target);
      this.processStats(target);
      this.processXp(target);
      this.processPerk(target);
    }
    this.processSummons();
    this.processShop();
  }

  private processDamage(target: PetInstance) {
    if (this.change.damage == undefined) return;
    const value = this.change.damage.value;
    const type = this.change.damage.type ?? DamageType.ABILITY;

    target.takeDamage(value, this.ctx.self.pet, type);
  }

  private processReduce(target: PetInstance) {
    if (this.change.reduce == undefined) return;
    const value = this.change.reduce.value;

    // TODO - Implement
    if (this.change.reduce.stat == "ATTACK") {
    }

    if (this.change.reduce.stat == "HEALTH") {
      if (this.change.reduce.type == "FLAT") target.removeHealth(value);
      if (this.change.reduce.type == "PERCENTAGE")
        target.removePercentageHealth(value);
    }
  }

  private processStats(target: PetInstance) {
    if (this.change.stats == undefined) return;
    if (this.change.stats.temporary)
      target.addTempStats(this.change.stats.value);
    else target.addStats(this.change.stats.value);
  }

  private processXp(target: PetInstance) {
    if (this.change.xp == undefined) return;
    target.addXp(this.change.xp);
  }

  private processSummons() {
    if (this.change.queuedSummon == undefined) return;
    const targetBoard =
      this.change.queuedSummon.team == Team.PLAYER
        ? this.ctx.team
        : this.ctx.enemyTeam;

    if (targetBoard == undefined) {
      logFor(LOG_LEVEL.STANDARD, "Target summon board unavailable");
      return;
    }

    const quantity = this.change.queuedSummon.quantity ?? 1;
    for (let i = 0; i < quantity; i++)
      targetBoard.pushSummonQueue(this.change.queuedSummon.reference);
  }

  private processPerk(target: PetInstance) {
    if (this.change.perk == undefined) return;
    const replace = this.change.perk.replace ?? false;
    if (replace) target.setPerk(this.change.perk.type);
    else if (target.getPerk() != this.change.perk.type)
      target.setPerk(this.change.perk.type);
  }

  private processTransform(target: PetInstance) {
    if (this.change.transform == undefined) return;
    target.transform(this.change.transform.into, this.change.transform.options);
  }

  private processShop() {
    if (this.change.shop == undefined) return;

    const shopAction = new ShopActions(this.ctx);
    const discount = this.change.shop.stocked?.discount ?? 0;

    if (this.change.shop.stocked) {
      if (this.ctx.shop == undefined)
        throw new Error("Expected shop to be defined");

      if (this.change.shop.stocked.replaced) {
        if (this.change.shop.stocked.pet) this.ctx.shop.pets = [];
        if (this.change.shop.stocked.food) this.ctx.shop.foods = [];
      }

      const quantity = this.change.shop.stocked.quantity ?? 1;
      const stockedFood = this.change.shop.stocked.food;
      const stockedPet = this.change.shop.stocked.pet;
      for (let i = 0; i < quantity; i++) {
        if (stockedFood) shopAction.stockShopFood(stockedFood, { discount });
        // TODO - Add support for stocking pets when needed
        if (stockedPet) {
        }
      }
    }

    if (this.change.shop.discount) {
      if (this.ctx.shop == undefined)
        throw new Error("Expected shop to be defined");
      const discount = this.change.shop.discount.value;

      if (this.change.shop.discount.pet)
        for (const pet of this.ctx.shop.pets)
          pet.discount = (pet.discount ?? 0) + discount;

      if (this.change.shop.discount.food)
        for (const food of this.ctx.shop.foods)
          food.discount = (food.discount ?? 0) + discount;
    }

    if (this.change.shop.gaveGold) {
      if (this.ctx.gold == undefined) this.ctx.gold = { delta: 0 };
      this.ctx.gold.delta += this.change.shop.gaveGold;
    }

    // TODO - Expand shop scaling to be handled reasonably
    if (this.change.shop.stats) {
      if (this.change.shop.stats.for == "Current") {
        if (this.ctx.shop?.pets == undefined)
          throw new Error("Expected shop pets to be defined");

        const tempHealth = this.change.shop.stats.value[1];
        for (const pet of this.ctx.shop.pets)
          pet.tempHealthBonus = (pet.tempHealthBonus ?? 0) + tempHealth;
      }
    }

    if (this.change.shop.multiplier) {
      if (this.ctx.bought && this.ctx.bought.food) {
        this.ctx.bought.food.multiplier += this.ctx.level;
      } else {
        logFor(
          LOG_LEVEL.WARNING,
          "Ability that multiplies food effect was activated without buying a food"
        );
      }
    }
  }
}

export function createAbilityMap(
  ...abilities: Ability[]
): Map<Trigger, Ability> {
  return new Map(abilities.map((ability) => [ability.trigger, ability]));
}
