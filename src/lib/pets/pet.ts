import { AbilityData, DamageType, type PetData, PetTooltip, type StaticPet, Trigger, } from "@/lib/types";
import { getMinimumXpFor } from "@/lib/board/board";
import { PET_REGISTRY, getPetTooltipText } from "@/lib/pets/index";
import {
  DEFAULT_MAX_ATTACK,
  DEFAULT_MAX_HEALTH,
  MAX_PET_EXPERIENCE,
  MAX_PET_LEVEL,
} from "@/lib/rules";
import {
  BasePerkType,
  decayPerk,
  DOES_NOT_DECAY,
  isAbilityPerk,
  isDefensivePerk,
  isOffensivePerk,
  isPerkUsed,
} from "@/lib/perks/perk";
import { LOG_LEVEL, logFor } from "@/lib/utils/log";
import { TransformPreserve } from "@/lib/pets/ability";

let nextId = 0;

type OptionalConstructor = {
  type?: StaticPet;
  id?: number;
};

// Where a limited or counting ability stands: `short` for the pet's card,
// `description` for its tooltip.
export type AbilityStatus = Readonly<{ isCounter: boolean; short: string; description: string }>;

export class PetInstance {
  private readonly id: number = 0;
  private readonly data: PetData;
  // Identifies the number of events (ex: Hurt: 2) that are unresolved on this PetInstance
  private eventStacks: Map<Trigger, number> = new Map();
  private type: StaticPet;
  private stored: PetInstance[] = [];

  static fromType(type: StaticPet): PetInstance {
    return new PetInstance(
      {
        attack: type.baseAttack,
        health: type.baseHealth,
        tempAttack: 0,
        tempHealth: 0,
        maxAttack: DEFAULT_MAX_ATTACK,
        maxHealth: DEFAULT_MAX_HEALTH,
        xp: 0,

        perk: null,
        abilityActivationsThisTurn: {} as Record<Trigger, number>,
      },
      { type }
    );
  }

  static fromMerge(a: PetInstance, b: PetInstance): PetInstance {
    const error = PetInstance.getMergeError(a, b);
    if (error !== "") throw new Error(error);

    if (a.getLevel() == MAX_PET_LEVEL || b.getLevel() == MAX_PET_LEVEL)
      throw new Error("Pet has reached max experience");

    const [aBaseAttack, aBaseHealth] = a.getBaseStats();
    const [bBaseAttack, bBaseHealth] = b.getBaseStats();
    const mergedAttack = Math.max(aBaseAttack, bBaseAttack) + 1;
    const mergedHealth = Math.max(aBaseHealth, bBaseHealth) + 1;

    const [aTempAttack, aTempHealth] = a.getTempStats();
    const [bTempAttack, bTempHealth] = b.getTempStats();
    const mergedTempAttack = Math.max(aTempAttack, bTempAttack);
    const mergedTempHealth = Math.max(aTempHealth, bTempHealth);

    const initialLevel = Math.max(a.getLevel(), b.getLevel());
    const mergedXp = Math.min(MAX_PET_EXPERIENCE, a.getXp() + b.getXp() + 1);

    const newPet = new PetInstance({
      type: a.getType(),
      attack: mergedAttack,
      health: mergedHealth,
      perk: a.getPerk() ?? b.getPerk(),
      xp: mergedXp,
      tempAttack: mergedTempAttack,
      tempHealth: mergedTempHealth,
      abilityActivationsThisTurn: {} as Record<Trigger, number>,
    });

    if (newPet.getLevel() > initialLevel) {
      newPet.logEvent(Trigger.level_up);
      if (!PetInstance.isStackingLevel2s(a, b)) {
        newPet.logEvent(Trigger.earned_shop_reward);
      }
    }
    return newPet;
  }

  static getMergeError(a: PetInstance, b: PetInstance): string {
    if (a.getType() !== b.getType())
      return "Pets must be the same type to merge";

    if (a.getLevel() == MAX_PET_LEVEL || b.getLevel() == MAX_PET_LEVEL)
      return "Pet has reached max experience";

    return "";
  }

  private static isStackingLevel2s(a: PetInstance, b: PetInstance) {
    return a.getLevel() == 2 && b.getLevel() == 2;
  }

  constructor(data: Partial<PetData>, args?: OptionalConstructor) {
    if (data.type == undefined && args?.type == undefined)
      throw new Error("Expected type to exist in PetRegistry or be supplied");

    if (args?.type) this.type = args.type;
    else this.type = PET_REGISTRY[data.type!];

    this.data = {
      attack: 1,
      health: 1,
      type: this.type.name,
      xp: 0,
      abilityActivationsThisTurn: {},
      tempAttack: 0,
      tempHealth: 0,
      maxAttack: DEFAULT_MAX_ATTACK,
      maxHealth: DEFAULT_MAX_HEALTH,
      sellValue: 1,
      ...data,
      perk: data.perk ? { ...data.perk } : null,
    };

    this.id = args?.id ?? nextId;
    // TODO - Consider setting ID by Board since all PetInstances should be owned by a Board anyways
    // Modulus is to prevent this from incrementing infinitely, since nextId is
    // not restricted to one battle simulation
    // This ID system may introduce a race condition?
    if (this.id == nextId) nextId = (nextId + 1) % 9999;
    this.clampStats();
    if (this.getHealth() <= 0) this.setEvent(Trigger.faint, 1);
  }

  clone = () => {
    return new PetInstance(this.getData(), {
      type: this.type,
      id: this.getId(),
    });
  };

  getData = () => structuredClone(this.data);
  getId = () => this.id;
  getType = () => this.type.name;

  getAttack = () => this.data.attack + this.data.tempAttack;
  getHealth = () => this.data.health + this.data.tempHealth;
  getStats = () => [this.getAttack(), this.getHealth()];
  getBaseStats = () => [this.data.attack, this.data.health];
  getTempStats = () => [this.data.tempAttack, this.data.tempHealth];
  getMaxStats = () => [this.data.maxAttack, this.data.maxHealth];
  getXp = () => this.data.xp;
  setXp = (value: number) => (this.data.xp = value);
  isMaxXp = () => this.data.xp >= MAX_PET_EXPERIENCE;
  getLevel = () => {
    if (this.data.xp >= 5) return 3;
    if (this.data.xp >= 2) return 2;
    return 1;
  };
  setLevel = (level: number) => (this.data.xp = getMinimumXpFor(level));
  getPerk = () => this.data.perk;
  setPerk = (perk: BasePerkType | null) => {
    if (perk == null) this.data.perk = null;
    else {
      this.data.perk = { ...perk };
      this.logEvent(Trigger.ate_food);
    }
  };
  incrementSellValue = (amount = 1) => (this.data.sellValue += amount);
  getSellValue = () => this.data.sellValue;

  getStatic = () => this.type;
  getAbilityDescription = () => {
    const desc = this.getStatic().description;
    if (typeof desc === "function") return desc(this.getLevel());
    return desc;
  };
  getAbilities = () => this.getStatic().abilities;
  getAbilityRelation = (trigger: Trigger) => this.getAbilities().get(trigger)?.relation;
  hasAbility = (trigger: Trigger) => this.getAbilities().has(trigger);
  // Null if none of its abilities have a limit or a counter.
  getAbilityStatus(): AbilityStatus | null {
    for (const { trigger, limit, counter } of this.getAbilities().values()) {
      const activations = this.data.abilityActivationsThisTurn[trigger] ?? 0;
      if (limit) {
        const uses = typeof limit.uses === "function" ? limit.uses(this.getLevel()) : limit.uses;
        // Attempts past the limit are counted too.
        const left = Math.max(0, uses - activations);
        return { isCounter: false, short: `${left}`, description: `Uses left: ${left}/${uses} per ${limit.per}.` };
      }
      if (counter) {
        const progress = `${activations % counter}/${counter}`;
        return { isCounter: true, short: progress, description: `Progress: ${progress}.` };
      }
    }
    return null;
  }
  getTooltipText(): string {
    const text = getPetTooltipText(this.type, this.getLevel());
    const status = this.getAbilityStatus();
    return text && status ? `${text}\n${status.description}` : text;
  }
  perkHasAbility = (trigger: Trigger) => {
    const perk = this.getPerk();
    if (perk && isAbilityPerk(perk)) return perk.trigger == trigger;
    return false;
  };

  // Fetches the number of unresolved events (ex: Hurt) currently present on this PetInstance
  getLoggedEvents = (trigger: Trigger) => this.eventStacks.get(trigger) ?? 0;

  // Logs an event to exactly the desired number of triggers.  Useful for Faint.
  setEvent(trigger: Trigger, count: number) {
    this.eventStacks.set(trigger, count);

    logFor(
      LOG_LEVEL.VERY_VERBOSE,
      `${this.getType()} (${this.getId()}) activated: ${Trigger[trigger]}`
    );
  }

  // Logs an event (ex: Pet was Hurt) to the PetInstance
  logEvent(trigger: Trigger) {
    const current = this.eventStacks.get(trigger) ?? 0;
    this.eventStacks.set(trigger, current + 1);

    logFor(
      LOG_LEVEL.VERY_VERBOSE,
      `${this.getType()} (${this.getId()}) activated: ${Trigger[trigger]}`
    );
  }

  // Attempts to remove a single stack of a logged event, and returns if the operation was successful
  resolveLoggedEventTrigger(trigger: Trigger) {
    const current = this.eventStacks.get(trigger) ?? 0;
    if (current <= 0) return false;
    this.eventStacks.set(trigger, current - 1);
    return true;
  }

  addStats(value: number[]) {
    this.addAttack(value[0]);
    this.addHealth(value[1]);
  }

  addAttack(value: number) {
    this.data.attack += value;
    this.clampStats();
  }

  // Note: Do not implement lower bound.  Negative health caused by damage is relevant for recoil abilities.
  addHealth(value: number) {
    this.data.health += value;
    this.clampStats();
  }

  addTempStats(value: number[]) {
    this.addTempAttack(value[0]);
    this.addTempHealth(value[1]);
  }

  addTempAttack(value: number) {
    this.data.tempAttack += value;
    this.clampStats();
  }

  addTempHealth(value: number) {
    this.data.tempHealth += value;
    this.clampStats();
  }

  // Returns the amount of XP successfully added
  addXp(value: number): number {
    const toAdd = Math.min(MAX_PET_EXPERIENCE - this.data.xp, value);
    const initialLevel = this.getLevel();

    this.data.xp += toAdd;
    const finalLevel = this.getLevel();

    if (finalLevel > initialLevel) {
      this.incrementSellValue(finalLevel - initialLevel);
      this.logEvent(Trigger.level_up);
      this.logEvent(Trigger.earned_shop_reward); // Always activates from adding XP directly
      this.clearAbilityActivation();
    }

    // Always add full stats provided by XP, even if all XP cannot be granted
    this.addStats([value, value]);
    return toAdd;
  }

  setStats(value: [number, number]): void {
    this.data.attack = value[0];
    this.data.health = value[1];
    this.clampStats();
  }

  clearTemporaryStats() {
    this.data.tempAttack = 0;
    this.data.tempHealth = 0;
  }

  clampStats() {
    const overflowAttack = Math.max(this.getAttack() - this.data.maxAttack, 0);
    if (overflowAttack > 0)
      this.data.tempAttack = Math.max(this.data.tempAttack - overflowAttack, 0);
    this.data.attack = Math.min(this.data.attack, this.data.maxAttack);

    const overflowHealth = Math.max(this.getHealth() - this.data.maxHealth, 0);
    if (overflowHealth > 0)
      this.data.tempHealth = Math.max(this.data.tempHealth - overflowHealth, 0);
    this.data.health = Math.min(this.data.health, this.data.maxHealth);
  }

  // Returns value removed
  removeHealth(value: number) {
    const toRemove = Math.min(value, this.getHealth() - 1);
    if (toRemove < 0) return 0;
    this.data.tempHealth -= toRemove;
    if (this.data.tempHealth < 0) {
      this.data.health += this.data.tempHealth;
      this.data.tempHealth = 0;
    }
    return toRemove;
  }

  // Returns value removed
  removePercentageHealth(fraction: number) {
    return this.removeHealth(Math.ceil(this.getHealth() * fraction));
  }

  // Returns value removed
  removeAttack(value: number) {
    const toRemove = Math.min(value, this.getAttack() - 1);
    if (toRemove < 0) return 0;
    this.data.tempAttack -= toRemove;
    if (this.data.tempAttack < 0) {
      this.data.attack += this.data.tempAttack;
      this.data.tempHealth = 0;
    }
    return toRemove;
  }

  // Returns value removed
  removePercentageAttack(fraction: number) {
    return this.removeAttack(Math.ceil(this.getAttack() * fraction));
  }

  // Deal damage to the targetPet while logging relevant events (Hurt, Knockout, Faint)
  attack(targetPet: PetInstance) {
    const { damage, instantKill, decayPerk } = this.getDamage();
    const realDamage = targetPet.takeDamage(damage, this, DamageType.DIRECT);

    if (realDamage > 0 && instantKill) {
      targetPet.setEvent(Trigger.faint, 1);
      // Peanut Butter only decays on having an effect
      if (decayPerk) this.decayPerk();

      // May have already gotten a knock-out without the perk - check to avoid double logging
      this.setEvent(Trigger.knock_out, 1);

      // Other offensive perks always decay, regardless of if they had a tangible impact
    } else if (decayPerk) this.decayPerk();

    return realDamage;
  }

  decayPerk() {
    const perk = this.data.perk;
    if (perk == null) return;
    if (perk.usesRemaining == DOES_NOT_DECAY) return;
    perk.usesRemaining -= 1;

    if (perk.usesRemaining == 0) this.data.perk = null;
  }

  private getDamage(damage = this.getAttack()): {
    damage: number;
    instantKill: boolean;
    decayPerk: boolean;
  } {
    const output = { damage, instantKill: false, decayPerk: false };
    if (isOffensivePerk(this.data.perk)) {
      output.damage += this.data.perk.extraDamage;
      output.instantKill = this.data.perk.instantKill;
      output.decayPerk = this.data.perk.usesRemaining != DOES_NOT_DECAY;
    }

    return output;
  }

  // Applies damage based on defensive perk properties.  Returns damage taken.
  takeDamage(value: number, source: PetInstance, type: DamageType): number {
    if (type === DamageType.UNDEFINED)
      throw new Error("DamageType is not specified.");

    if (isDefensivePerk(this.data.perk) && isPerkUsed(type, this.data.perk)) {
      const minimumDamage = Math.min(value, this.data.perk.minimumDamageTaken);
      value = Math.max(value - this.data.perk.blocksFor, minimumDamage);
      if (this.data.perk.blocksAllDamage) value = 0;
      this.data.perk = decayPerk(this.data.perk);
    }

    value = Math.max(value, 0);
    if (value > 0) this.logEvent(Trigger.hurt);
    if (value >= this.getHealth()) {
      this.setEvent(Trigger.faint, 1);
      source.logEvent(Trigger.knock_out);
    }
    this.addHealth(-value);
    return value;
  }

  // Logs the use an ability, and returns true if the ability is under the provided activation limit
  logAndVerifyAbilityLimit(trigger: Trigger, activationLimit: number): boolean {
    const count = this.data.abilityActivationsThisTurn[trigger] ?? 0;
    this.logAbilityActivated(trigger);
    return count < activationLimit;
  }

  // Increments ability counter and returns the current value
  logAbilityActivated(trigger: Trigger, activations = 1): number {
    const count = this.data.abilityActivationsThisTurn[trigger] ?? 0;
    this.data.abilityActivationsThisTurn[trigger] = count + activations;
    return count;
  }

  refundAbilityActivation(trigger: Trigger, refund = 1) {
    const count = this.data.abilityActivationsThisTurn[trigger] ?? 0;
    if (count > 0)
      this.data.abilityActivationsThisTurn[trigger] = Math.max(
        count - refund,
        0
      );
  }

  getAbilityActivation = (trigger: Trigger) =>
    this.data.abilityActivationsThisTurn[trigger] ?? 0;

  clearAbilityActivation = () =>
    (this.data.abilityActivationsThisTurn = {} as Record<Trigger, number>);

  storePet = (pet: PetInstance) => this.stored.push(pet);
  getStoredPets = () => this.stored;
  clearStoredPets = () => (this.stored = []);

  transform(into: StaticPet, options: TransformPreserve) {
    this.logEvent(Trigger.transformed);

    this.type = into;

    const keepStats = options.stats ?? true;
    if (!keepStats) {
      this.setStats([into.baseAttack, into.baseHealth]);
      this.clearTemporaryStats();
    }

    const keepXp = options.experience ?? true;
    if (!keepXp) this.setXp(getMinimumXpFor(this.getLevel()));

    const keepLevel = options.level ?? true;
    if (!keepLevel) this.setXp(0);

    const keepPerk = options.perk ?? true;
    if (!keepPerk) this.setPerk(into.innatePerk ?? null);
  }

  toString(): string {
    return `${this.getType()} (${this.getAttack()}/${this.getHealth()}) [${this.getId()}]`;
  }
}

// The client-facing data for a pet at `level`: plain JSON values only, with
// each ability reduced to its trigger and the description resolved.
export function getTooltip(pet: StaticPet, level: number): PetTooltip {
  const { abilities, description, ...data } = pet;
  return {
    ...data,
    abilities: Array.from(abilities.values(), ({ trigger }): AbilityData => ({
      trigger,
    })),
    description:
      typeof description === "function" ? description(level) : description,
  };
}

// A brand-new level-1 pet, as bought from the shop. `tempHealthBonus` is the
// shop item's health bonus (e.g. from Duck). Used by the buy route and the
// client's optimistic preview so the preview matches what the server places.
export function createPet(def: StaticPet, tempHealthBonus = 0): PetData {
  return {
    maxAttack: DEFAULT_MAX_ATTACK,
    maxHealth: DEFAULT_MAX_HEALTH,
    tempAttack: 0,
    tempHealth: 0,
    type: def.name,
    attack: def.baseAttack,
    health: def.baseHealth + tempHealthBonus,
    perk: def.innatePerk ?? null,
    xp: 0,
    sellValue: 1,
    abilityActivationsThisTurn: {} as Record<Trigger, number>,
  };
}
