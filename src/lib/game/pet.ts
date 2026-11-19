import {
  AbilityData,
  type BattleAbilityContext,
  DamageType,
  type PetData,
  PetTooltip,
  type StaticPet,
  Trigger,
} from "@/lib/types";
import { getAbility, getTriggerCount } from "@/lib/pets/ability";
import { computeLevel, getMinimumXpFor } from "@/lib/game/board";
import { PET_REGISTRY } from "@/lib/pets";
import { LOG_LEVEL, LOGGING, MAX_PET_EXPERIENCE } from "@/lib/game/rules";
import { BasePerkType, decayPerk, isDefensivePerk, isOffensivePerk, isPerkUsed, } from "@/lib/game/perk";

let nextId = 0;

export class PetInstance {
  private readonly id: number = 0;
  private readonly data: PetData;
  private triggerStack: Map<Trigger, number> = new Map();
  private readonly petRegistry;

  static fromType(
    type: string,
    petRegistry?: Record<string, StaticPet>
  ): PetInstance {
    const staticPet = petRegistry ? petRegistry[type] : PET_REGISTRY[type];
    return new PetInstance(
      {
        type,

        attack: staticPet.baseAttack,
        health: staticPet.baseHealth,
        tempAttack: 0,
        tempHealth: 0,
        maxAttack: 50,
        maxHealth: 50,

        // TODO: Move level to be purely derived from XP
        level: 1,
        xp: 0,

        perk: null,
        abilityActivationsThisTurn: {} as Record<Trigger, number>,
      },
      petRegistry
    );
  }

  static fromMerge(
    a: PetInstance,
    b: PetInstance,
    petRegistry?: Record<string, StaticPet>
  ): PetInstance {
    const [aBaseAttack, aBaseHealth] = a.getBaseStats();
    const [bBaseAttack, bBaseHealth] = b.getBaseStats();
    const mergedAttack = Math.max(aBaseAttack, bBaseAttack) + 1;
    const mergedHealth = Math.max(aBaseHealth, bBaseHealth) + 1;

    const [aTempAttack, aTempHealth] = a.getTempStats();
    const [bTempAttack, bTempHealth] = b.getTempStats();
    const mergedTempAttack = Math.max(aTempAttack, bTempAttack);
    const mergedTempHealth = Math.max(aTempHealth, bTempHealth);

    const mergedXp = Math.min(MAX_PET_EXPERIENCE, a.getXp() + b.getXp() + 1);

    return new PetInstance(
      {
        type: a.getType(),
        attack: mergedAttack,
        health: mergedHealth,
        perk: a.getPerk() ?? b.getPerk(),
        xp: mergedXp,
        level: computeLevel(mergedXp),
        tempAttack: mergedTempAttack,
        tempHealth: mergedTempHealth,
        abilityActivationsThisTurn: {} as Record<Trigger, number>,
      },
      petRegistry
    );
  }

  constructor(
    data: PetData,
    petRegistry?: Record<string, StaticPet>,
    id?: number
  ) {
    this.petRegistry = petRegistry ?? PET_REGISTRY;
    this.data = {
      tempAttack: 0,
      tempHealth: 0,
      maxAttack: 50,
      maxHealth: 50,
      ...data,
    };

    this.id = id ?? nextId;
    // TODO - Consider setting ID by Board since all PetInstances should be owned by a Board anyways
    // Modulus is to prevent this from incrementing infinitely, since nextId is
    // not restricted to one battle simulation
    // This ID system may introduce a race condition?
    if (this.id == nextId) nextId = (nextId + 1) % 9999;
    this.clampStats();
  }

  clone = () => {
    return new PetInstance(this.getData(), this.petRegistry, this.getId());
  };

  getData = () => {
    return { ...this.data } as PetData;
  };
  getId = () => this.id;
  getType = () => this.data.type;

  getAttack = () => this.data.attack + (this.data.tempAttack ?? 0);
  getHealth = () => this.data.health + (this.data.tempHealth ?? 0);
  getStats = () => [this.getAttack(), this.getHealth()];
  getBaseStats = () => [this.data.attack, this.data.health];
  // TODO: Remove coalescing after making tempAttack / tempHealth a required field
  getTempStats = () => [this.data.tempAttack ?? 0, this.data.tempHealth ?? 0];
  getMaxStats = () => [this.data.maxAttack, this.data.maxHealth];
  getXp = () => this.data.xp;
  // TODO: Remove Lvl from PetData
  getLevel = () => this.data.level;
  getPerk = () => this.data.perk;
  setPerk = (perk: BasePerkType) => (this.data.perk = { ...perk });
  // TODO: Implement sell value to update based on level-up
  getSellValue = () => this.data.sellValue ?? this.data.level;

  getStatic = () => this.petRegistry[this.data.type];
  getAbilityDescription = () => {
    const desc = this.getStatic().description;
    if (typeof desc === "function") return desc(this.getLevel());
    return desc;
  };
  getAbilities = () => this.getStatic().abilities;
  hasAbility = (trigger: Trigger) => {
    return this.getStatic().abilities?.has(trigger);
  };

  getTrigger = (trigger: Trigger) => this.triggerStack.get(trigger) ?? 0;
  logTrigger(trigger: Trigger) {
    const current = this.triggerStack.get(trigger) ?? 0;
    this.triggerStack.set(trigger, current + 1);

    if (LOGGING >= LOG_LEVEL.VERY_VERBOSE)
      console.log(
        `${this.getType()} (${this.getId()}) activated: ${Trigger[trigger]}`
      );
  }

  resolveTrigger(trigger: Trigger) {
    const current = this.triggerStack.get(trigger) ?? 0;
    if (current <= 0) return false;
    this.triggerStack.set(trigger, current - 1);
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
    this.data.tempAttack = this.data.tempAttack ?? 0; // TODO: Remove after making tempAttack a required field
    this.data.tempAttack += value;
    this.clampStats();
  }

  addTempHealth(value: number) {
    this.data.tempHealth = this.data.tempHealth ?? 0; // TODO: Remove after making tempHealth a required field
    this.data.tempHealth += value;
    this.clampStats();
  }

  // Returns the amount of XP successfully added
  addXp(value: number): number {
    const toAdd = Math.min(MAX_PET_EXPERIENCE - this.data.xp, value);
    this.data.xp += toAdd;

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
    this.data.maxAttack = this.data.maxAttack ?? 50; // TODO: Remove after making maxAttack a required field
    this.data.maxHealth = this.data.maxHealth ?? 50; // TODO: Remove after making maxHealth a required field
    this.data.tempAttack = this.data.tempAttack ?? 0; // TODO: Remove after making tempAttack a required field
    this.data.tempHealth = this.data.tempHealth ?? 0; // TODO: Remove after making tempHealth a required field

    this.data.attack = Math.min(this.data.attack, this.data.maxAttack);
    const overflowAttack =
      this.data.maxAttack - (this.data.attack + this.data.tempAttack);
    this.data.tempAttack = Math.min(this.data.tempAttack, overflowAttack);

    this.data.health = Math.min(this.data.health, this.data.maxHealth);
    const overflowHealth =
      this.data.maxHealth - (this.data.health + this.data.tempHealth);
    this.data.tempHealth = Math.min(this.data.tempHealth, overflowHealth);
  }

  // Returns value removed
  removeHealth(value: number) {
    const toRemove = Math.min(value, this.data.health - 1);
    this.data.health -= toRemove;
    return toRemove;
  }

  // Returns value removed
  removePercentageHealth(fraction: number) {
    return this.removeHealth(Math.ceil(this.getHealth() * fraction));
  }

  attack(targetPet: PetInstance): {
    dmgToPlayer: number;
    dmgToOpponent: number;
  } {
    const dmgToPlayer = targetPet.takeDamage(
      this.dealDamage(),
      DamageType.DIRECT
    );
    const dmgToOpponent = this.takeDamage(
      targetPet.dealDamage(),
      DamageType.DIRECT
    );

    if (targetPet.getTrigger(Trigger.faint) > 0)
      this.logTrigger(Trigger.knock_out);

    if (this.getTrigger(Trigger.faint) > 0)
      targetPet.logTrigger(Trigger.knock_out);

    return { dmgToPlayer, dmgToOpponent };
  }

  // Get attack damage based on offensive perk properties.
  // NOTE: This INTENTIONALLY decays offensive perks
  // TODO: Perks should likely be handled elsewhere to allow mixed affect perks (ex: Honeydew, Guava) to work as expected
  dealDamage(value = this.data.attack) {
    if (isOffensivePerk(this.data.perk)) {
      value += this.data.perk.extraDamage;

      // TODO - Decay should be handled by takeDamage to avoid removing the perk before using it
      if (this.data.perk.instantKill) return value;
      this.data.perk = decayPerk(this.data.perk);
    }

    return value;
  }

  // Applies damage based on defensive perk properties.  Returns damage taken.
  takeDamage(value: number, type: DamageType, instantKill = false): number {
    if (type === DamageType.UNDEFINED)
      throw new Error("DamageType is not specified.");

    if (isDefensivePerk(this.data.perk) && isPerkUsed(type, this.data.perk)) {
      const minimumDamage = Math.min(value, this.data.perk.minimumDamageTaken);
      value = Math.max(value - this.data.perk.blocksFor, minimumDamage);
      this.data.perk = decayPerk(this.data.perk);
    }

    if (instantKill && value > 0) value = this.data.health;
    if (value >= this.getHealth()) this.logTrigger(Trigger.faint);

    if (value > 0) {
      this.addHealth(-value);
      this.logTrigger(Trigger.hurt);
    } else {
      return 0;
    }

    return value;
  }

  logAndVerifyAbilityLimit(
    trigger: Trigger,
    triggerLimit: number
  ): boolean {
    const count = this.data.abilityActivationsThisTurn[trigger] ?? 0;
    this.logAbilityActivated(trigger);
    return count >= triggerLimit;
  }

  logAbilityActivated(trigger: Trigger, activations = 1): number {
    const count = this.data.abilityActivationsThisTurn[trigger] ?? 0;
    this.data.abilityActivationsThisTurn[trigger] = count + activations;
    return count;
  }

  getAbilityActivation = (trigger: Trigger) =>
    this.data.abilityActivationsThisTurn[trigger] ?? 0;

  clearAbilityActivation = () =>
    (this.data.abilityActivationsThisTurn = {} as Record<Trigger, number>);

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

type FriendAheadTrigger =
  Trigger.friend_ahead_attacks | Trigger.friend_ahead_faints;

export function friendAheadAbility(
  pet: PetData | undefined,
  trigger: FriendAheadTrigger,
  petRegistry: Record<string, StaticPet>
): ((ctx: BattleAbilityContext) => void) | null {
  if (!pet || pet.health <= 0) return null;
  return getAbility(petRegistry[pet.type], trigger)?.fn ?? null;
}

// A brand-new level-1 pet, as bought from the shop. `tempHealthBonus` is the
// shop item's health bonus (e.g. from Duck). Used by the buy route and the
// client's optimistic preview so the preview matches what the server places.
export function createPet(def: StaticPet, tempHealthBonus = 0): PetData {
  return {
    type: def.name,
    attack: def.baseAttack,
    health: def.baseHealth + tempHealthBonus,
    perk: def.innatePerk ?? null,
    xp: 0,
    level: 1,
    abilityActivationsThisTurn: {} as Record<Trigger, number>,
  };
}

// What a transform keeps from the old pet; see transformPet.
export enum TransformPreserve {
  stats,
  perk,
  level,
  experience,
}

const DEFAULT_TRANSFORM_PRESERVE: ReadonlyMap<TransformPreserve, boolean> =
  new Map([
    [TransformPreserve.stats, true],
    [TransformPreserve.perk, true],
    [TransformPreserve.level, true],
    [TransformPreserve.experience, true],
  ]);

// Turns `pet` into `into` in place (same position), keeping whatever
// `preserve` doesn't set to false, then fires the new form's "transformed"
// ability. Dropping stats gives `into`'s base stats, dropping the perk gives
// its innate perk, dropping the level resets to level 1 with no experience,
// and dropping experience removes progress beyond the current level.
export function transformPet(
  pet: PetData,
  into: StaticPet,
  friends: PetData[],
  preserve: ReadonlyMap<TransformPreserve, boolean> = new Map()
): void {
  const keeps = (part: TransformPreserve) =>
    preserve.get(part) ?? DEFAULT_TRANSFORM_PRESERVE.get(part);

  pet.type = into.name;
  if (!keeps(TransformPreserve.stats)) {
    pet.attack = into.baseAttack;
    pet.health = into.baseHealth;
    delete pet.tempAttack;
    delete pet.tempHealth;
  }
  if (!keeps(TransformPreserve.perk)) pet.perk = into.innatePerk ?? null;
  if (!keeps(TransformPreserve.level)) pet.level = 1;
  if (!keeps(TransformPreserve.level) || !keeps(TransformPreserve.experience)) {
    pet.xp = getMinimumXpFor(pet.level);
  }
  getAbility(into, Trigger.transformed)?.fn({
    self: pet,
    friends,
    level: pet.level,
  });
}
// Records one more `trigger` on `pet` and returns the new count. Abilities
// that fire every Nth trigger check it with a modulus (count % N === 0).
export function incrementTriggerCount(
  pet: PetData,
  trigger: Trigger
): number {
  const count = getTriggerCount(pet, trigger) + 1;
  pet.abilityActivationsThisTurn = {
    ...pet.abilityActivationsThisTurn,
    [trigger]: count,
  };
  return count;
}

// For abilities that stop after `limit` triggers: records one more `trigger`
// and returns true, or returns false once the limit is reached.
export function tryIncrementTriggerCount(
  pet: PetData,
  trigger: Trigger,
  limit: number
): boolean {
  if (getTriggerCount(pet, trigger) >= limit) return false;
  incrementTriggerCount(pet, trigger);
  return true;
}