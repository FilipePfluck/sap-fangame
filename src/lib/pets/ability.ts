import {
  AbilityContext,
  AbilityRelation,
  DamageType,
  FoodType,
  LimitPeriod,
  StaticPet,
  Team,
  Trigger,
} from "@/lib/types";
import { PetInstance } from "@/lib/pets/pet";
import { SummonReference } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { ShopActions } from "@/lib/game/ability-actions";
import { LOG_LEVEL, logFor } from "@/lib/utils/log";
import {
  AbilityPerk,
  BasePerkType,
  DefensivePerk,
  OffensivePerk,
} from "@/lib/perks/perk";

// How often an ability can activate ("Works 3 times per turn").
export type AbilityLimit = Readonly<{
  uses: number | ((level: number) => number);
  per: LimitPeriod;
}>;

export type Ability = {
  trigger: Trigger;
  // Which team and related pets should activate the ability
  // Ex: Hedgehog (team: player, relation: self) - Activates when it itself faints
  // Ex: Turkey (team: player, relation: friend) - Activates on another pet summoning
  // Ex: Kangaroo (team: player, relation: ahead) - Activates on another pet summoning
  relation: AbilityRelation;
  fn: (ctx: AbilityContext) => ProcessChange | ProcessChange[];
  // `limit` and `counter` are only shown on the pet's card: `fn` does the counting.
  limit?: AbilityLimit;
  // How many triggers each activation takes (Wolverine: 4 friends hurt).
  counter?: number;
};
export type AbilityResponse = {
  source?: LocatedPet;
  targets?: PetInstance[];
  change: ChangeRequest;
};

export enum StatTarget {
  DEFAULT,
  HIGHEST,
  LOWEST,
}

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
    target?: StatTarget;
    multiplier?: number;
    temporary?: boolean;
  };
  logEvent?: {
    event: Trigger;
    quantity?: number;
  };
  xp?: number;
  sellValue?: number;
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
      multiplier?: number;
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


// Used to process abilities in a consistent manner using data
export class ProcessChange {
  response: AbilityResponse;
  readonly ctx?: Partial<AbilityContext>;
  private readonly targets: PetInstance[];
  private change: ChangeRequest;

  static NO_CHANGE_ABILITY = {} as ChangeRequest;

  static noChange() {
    return new ProcessChange(this.NO_CHANGE_ABILITY, [], undefined, false);
  }

  constructor(
    change: ChangeRequest,
    targets: PetInstance[] = [],
    ctx?: Partial<AbilityContext>,
    process: boolean = true
  ) {
    this.ctx = ctx;
    this.targets = targets ?? [];
    this.change = change;

    this.response = {
      source: ctx?.self,
      targets: targets?.filter((p) => p != null).map((p) => p.clone()),
      change,
    };

    logFor(LOG_LEVEL.STANDARD, this.toString());
    if (process) this.process();
  }

  private process() {
    for (const target of this.targets) {
      this.processTransform(target);
      this.processDamage(target);
      this.processReduce(target);
      this.processStats(target);
      this.processLogEvent(target);
      this.processXp(target);
      this.processSellValue(target);
      this.processPerk(target);
    }
    this.processSummons();
    this.processShop();
  }

  private processDamage(target: PetInstance) {
    if (this.change.damage == undefined) return;
    if (this.ctx == undefined)
      throw new Error("Context required for processDamage");
    if (this.ctx.self == undefined)
      throw new Error("Context.self required for processDamage");

    const value = this.change.damage.value;
    const type = this.change.damage.type ?? DamageType.ABILITY;

    target.takeDamage(value, this.ctx.self.pet, type);
  }

  private processReduce(target: PetInstance) {
    if (this.change.reduce == undefined) return;
    const value = this.change.reduce.value;

    if (this.change.reduce.stat == "ATTACK") {
      if (this.change.reduce.type == "FLAT") target.removeAttack(value);
      if (this.change.reduce.type == "PERCENTAGE")
        target.removePercentageAttack(value);
    }

    if (this.change.reduce.stat == "HEALTH") {
      if (this.change.reduce.type == "FLAT") target.removeHealth(value);
      if (this.change.reduce.type == "PERCENTAGE")
        target.removePercentageHealth(value);
    }
  }

  private processStats(target: PetInstance) {
    if (this.change.stats == undefined) return;
    const targetStat = this.change.stats.target ?? StatTarget.DEFAULT;
    const isTemporary = this.change.stats.temporary ?? false;
    const multiplier = this.change.stats.multiplier ?? 1;

    switch (targetStat) {
      case StatTarget.DEFAULT:
        this.addStats(
          target,
          [
            this.change.stats.value[0] * multiplier,
            this.change.stats.value[1] * multiplier,
          ],
          isTemporary
        );
        break;

      case StatTarget.HIGHEST:
        this.addToHighestStat(
          target,
          this.change.stats.value[0] * multiplier,
          isTemporary
        );
        break;

      case StatTarget.LOWEST:
        this.addToLowestStat(
          target,
          this.change.stats.value[0] * multiplier,
          isTemporary
        );
        break;
    }
  }

  private addToHighestStat(
    target: PetInstance,
    value: number,
    temporary: boolean
  ) {
    if (target.getAttack() >= target.getHealth())
      this.addStats(target, [value, 0], temporary);
    else this.addStats(target, [0, value], temporary);
  }

  private addToLowestStat(
    target: PetInstance,
    value: number,
    temporary: boolean
  ) {
    if (target.getAttack() >= target.getHealth())
      this.addStats(target, [0, value], temporary);
    else this.addStats(target, [value, 0], temporary);
  }

  private addStats(target: PetInstance, stats: number[], temporary: boolean) {
    if (temporary) target.addTempStats(stats);
    else target.addStats(stats);
  }

  private processLogEvent(target: PetInstance) {
    if (this.change.logEvent == undefined) return;
    const quantity = this.change.logEvent.quantity ?? 1;
    for (let i = 0; i < quantity; i++)
      target.logEvent(this.change.logEvent.event);
  }

  private processXp(target: PetInstance) {
    if (this.change.xp == undefined) return;
    target.addXp(this.change.xp);
  }

  private processSellValue(target: PetInstance) {
    if (this.change.sellValue == undefined) return;
    target.incrementSellValue(this.change.sellValue);
  }

  private processSummons() {
    if (this.change.queuedSummon == undefined) return;
    if (this.ctx == undefined)
      throw new Error("Context required for processSummons");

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
    if (this.ctx == undefined) throw new Error("Context required for shop");

    const shopAction = new ShopActions(this.ctx);
    const discount = this.change.shop.stocked?.discount ?? 0;
    const multiplier = this.change.shop.stocked?.multiplier ?? 1;

    if (this.change.shop.stocked) {
      if (this.ctx.shop == undefined)
        throw new Error("Expected shop to be defined");

      if (this.change.shop.stocked.replaced) {
        if (this.change.shop.stocked.pet) this.ctx.shop.shopPets = [];
        if (this.change.shop.stocked.food) this.ctx.shop.shopFoods = [];
      }

      const quantity = this.change.shop.stocked.quantity ?? 1;
      const stockedFood = this.change.shop.stocked.food;
      const stockedPet = this.change.shop.stocked.pet;
      for (let i = 0; i < quantity; i++) {
        if (stockedFood)
          shopAction.stockShopFood(stockedFood, { discount, multiplier });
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
        for (const pet of this.ctx.shop.shopPets)
          pet.discount = (pet.discount ?? 0) + discount;

      if (this.change.shop.discount.food)
        for (const food of this.ctx.shop.shopFoods)
          food.discount = (food.discount ?? 0) + discount;
    }

    if (this.change.shop.gaveGold) {
      if (this.ctx.gold == undefined) this.ctx.gold = { delta: 0 };
      this.ctx.gold.delta += this.change.shop.gaveGold;
    }

    // TODO - Expand shop scaling to be handled reasonably
    if (this.change.shop.stats) {
      if (this.change.shop.stats.for == "Current") {
        if (this.ctx.shop?.shopPets == undefined)
          throw new Error("Expected shop pets to be defined");

        const tempHealth = this.change.shop.stats.value[1];
        for (const pet of this.ctx.shop.shopPets)
          pet.tempHealthBonus = (pet.tempHealthBonus ?? 0) + tempHealth;
      }
    }

    if (this.change.shop.multiplier) {
      if (this.ctx.bought && this.ctx.bought.multiplier) {
        this.ctx.bought.multiplier += this.change.shop.multiplier;
      } else {
        logFor(
          LOG_LEVEL.WARNING,
          "Ability that multiplies food effect was activated without buying a food"
        );
      }
    }
  }

  toString() {
    const output = [];
    const firstEntry = ["\t>> Change: "];
    if (this.targets.length > 0)
      firstEntry.push(`to ${this.targets.map((p) => p.toString()).join(", ")}`);
    if (this.ctx?.self) firstEntry.push(`by ${this.ctx.self.pet.toString()}`);
    if (this.ctx?.source) firstEntry.push(`from event on ${this.ctx.source.pet.toString()}`);
    output.push(firstEntry.join(" "));

    if (this.change.damage)
      output.push(`took ${this.change.damage.value} damage`);

    if (this.change.reduce) {
      const reduce = this.change.reduce;
      const msg = [reduce.stat.toLowerCase()];
      msg.push("reduced by");
      if (reduce.type == "PERCENTAGE") msg.push(`${reduce.value * 100}%`);
      else msg.push(`${reduce.value}`);
      output.push(msg.join(" "));
    }

    if (this.change.progress) {
      const progress = this.change.progress;
      output.push(`reached ${progress.current}/${progress.required}`);
    }

    if (this.change.stats) {
      const stats = this.change.stats;
      const msg = ["gained"];
      if (stats.temporary) msg.push("temporary");
      msg.push(`+${stats.value.join("/")}`);
      output.push(msg.join(" "));
    }

    if (this.change.xp) output.push(`gained +${this.change.xp} XP`);

    if (this.change.sellValue)
      output.push(`gained +${this.change.sellValue}g sell value`);

    if (this.change.transform) {
      const transform = this.change.transform;
      const msg = [`transformed into ${transform.into.name}`];

      if (transform.options.stats === false)
        msg.push(
          `with ${transform.into.baseAttack}/${transform.into.baseHealth}`
        );

      if (transform.options.perk === false) {
        const newPerk = transform.into.innatePerk;
        if (newPerk == null) msg.push("with perk removed");
        else msg.push(`with ${newPerk.name}`);
      }

      if (transform.options.level === false) msg.push("with no experience");

      if (transform.options.experience === false)
        msg.push("reduced to nearest level");

      output.push(msg.join(" "));
    }

    if (this.change.shop) {
      const shop = this.change.shop;
      if (shop.stocked) {
        const msg = [shop.stocked.replaced ? "replaced" : "stocked"];
        if (shop.stocked.quantity && shop.stocked.quantity > 1)
          msg.push(shop.stocked.quantity.toString());
        else msg.push("a(n)");
        if (shop.stocked.pet) msg.push(shop.stocked.pet.name);
        if (shop.stocked.food) msg.push(shop.stocked.food.name);
        if (shop.stocked.discount && shop.stocked.discount > 0)
          msg.push(`with ${shop.stocked.discount.toString()}g discount`);
        output.push(msg.join(" "));
      }

      if (shop.multiplier)
        output.push(`applied x${shop.multiplier + 1} to food`);

      if (shop.discount) {
        if (shop.discount.pet)
          output.push(`discounted shop pets by ${shop.discount.value}`);
        if (shop.discount.food)
          output.push(`discounted shop food by ${shop.discount.value}`);
      }

      if (shop.gaveGold) output.push(`gave +${shop.gaveGold} gold`);

      if (shop.stats) {
        const amount = shop.stats.value.join("/");
        const target = shop.stats.for.toLowerCase();
        output.push(`gave +${amount} to ${target} shop pets`);
      }
    }

    if (this.change.perk) output.push(`gained ${this.change.perk.type.name}`);

    if (this.change.queuedSummon) {
      const queued = this.change.queuedSummon;
      const msg = ["queued"];
      if (queued.quantity && queued.quantity > 1)
        msg.push(queued.quantity.toString());
      msg.push(queued.reference.summoned.toString());
      if (queued.team == Team.ENEMY) msg.push("for enemy");
      msg.push(`at ${queued.reference.index}`);
      if (queued.reference.waitsForSpace) msg.push("if there's space");
      if (queued.reference.skipsFriendSummoned)
        msg.push("without activating summoned abilities");
      output.push(msg.join(" "));
    }

    return output.join("\n\t> ") + "\n";
  }
}

export function createAbilityMap(
  ...abilities: Ability[]
): Map<Trigger, Ability> {
  return new Map(abilities.map((ability) => [ability.trigger, ability]));
}

