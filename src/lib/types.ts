import {
  AbilityPerk,
  type BasePerkType,
  type DefensivePerk,
  type OffensivePerk,
} from "@/lib/perks/perk";
import { PetInstance } from "@/lib/pets/pet";
import { Board } from "@/lib/board/board";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { Ability } from "@/lib/pets/ability";

export type PetData = {
  type: string;
  attack: number;
  health: number;
  maxAttack: number;
  maxHealth: number;
  perk: BasePerkType | OffensivePerk | DefensivePerk | AbilityPerk | null;
  xp: number;
  sellValue: number;
  // Portions of attack/health already included above that are removed at the
  // start of the next turn (e.g. Horse's shop buff).
  tempAttack: number;
  tempHealth: number;
  abilityActivationsThisTurn: Partial<Record<Trigger, number>>;
  // Friends swallowed this battle (Whale), each already at the level it will
  // be released at.
  swallowedPets?: PetData[];
};

export type ShopPet = {
  type: string;
  frozen: boolean;
  tempHealthBonus?: number;
  // Gold knocked off this item's price (set by abilities); see lib/game/costs.
  discount?: number;
  // Shop pets sharing a chainId are a level-up reward: buying one removes the rest.
  chainId?: string;
};

export type ShopFood = {
  type: string;
  frozen: boolean;
  // Gold knocked off this item's price (set by abilities); see lib/game/costs.
  discount?: number;
  // See lib/game/food for exact behavior
  multiplier?: number;
};

export type ApiBoard = (PetData | null)[];

// TODO - Would be nice to rename shopPets / shopFoods to just pets / foods
// Believe this is blocked by Prisma DB definitions
export type ShopState = {
  shopPets: ShopPet[];
  shopFoods: ShopFood[];
};

export type BattleStep = {
  attackerTeam: PetData[];
  defenderTeam: PetData[];
  description: string;
};

// Used by Pet and Perk abilities to interact with the game state
export type AbilityContext = {
  // Pet that emitted the event (ex: Hurt). NOTE: Not available for Start of Turn and End Turn events, as these are global events rather than triggered by a specific pet.
  source: LocatedPet;

  // Most recent trigger that is NOT Trigger.ability_activated
  lastTrigger?: Trigger;

  // Level ability called at is not necessarily determined by self
  level: number;

  // Pet activating an ability
  self: LocatedPet;

  // Teams relative to the pet activating an ability
  team: Board;
  enemyTeam?: Board;

  targets?: PetInstance[];

  // TODO - Aggregate all properties related to Shop into ShopState
  shop?: ShopState;
  gold?: { delta: number };
  // TODO - Should be replaced with checking if shop is defined instead
  inShop?: boolean;
  // Items stocked by the abilities firing together, so a batch never evicts
  // itself.
  justStocked?: Set<object>;
  bought?: {
    // TODO - Consider removing as this is already tracked using source
    pet?: StaticPet;
    food?: BoughtFood;
  };
  lastBattleResult?: "WIN" | "DRAW" | "LOSS";

  // If this ability was forcibly activated by another pet, rather than by it's own trigger
  // Ex: Tiger, Anubis
  externallyActivated?: boolean;
};

// Pet archetypes from the Tags spec. Super is not an archetype; pets count it
// separately.
// In display order.
export enum Tag {
  Summon,
  Hurt,
  Food,
  Guard,
  Perk,
  Ailment,
  Cycle,
  Roll,
  LevelUp,
  Gold,
  Toy,
  Transform,
  Buff,
  Disruption,
  Biome,
  Collapse,
  Honey,
  Leavings,
  Rings,
  Shield,
  Shift,
}

export enum Trigger {
  sell,
  pet_buy,
  food_buy,
  faint,
  summoned,
  start_of_battle,
  level_up,
  start_of_turn,
  end_turn,
  before_attack,
  after_attack,
  knock_out,
  hurt,
  ate_food,
  transformed,
  earned_shop_reward,
  ability_activated,
}

export enum AbilityRelation {
  SELF,
  FRIENDLY,
  FRIEND,
  FRIENDLY_AHEAD,
  BEHIND,
  FRIENDLY_ADJACENT,
  ANY,
  ENEMY,
  ANY_AHEAD,
  ANY_FRIENDLY_AHEAD,
  ANY_BEHIND,
  OPPOSITE,
}

// What an ability's uses are counted over ("Works 3 times per turn").
export enum LimitPeriod {
  Turn = "turn",
  Battle = "battle",
}

export type AbilityData = Pick<Ability, "trigger">;

// Properties distinct to all of a particular pet.  Contains non-serializable information, and should never be passed to the frontend.
export type StaticPet = {
  name: string;
  // Unique among pets. Packs store pets by ID, so it never changes.
  id: number;
  sprite: string;
  tier: number;
  baseAttack: number;
  baseHealth: number;
  isToken: boolean;
  // Archetype tags, each at most once, in the pack editor's order.
  tags: Tag[];
  // Super tags can repeat, so they're a count. tags + superTags is at most 3.
  superTags: number;
  abilities: Map<Trigger, Ability>;
  innatePerk?:
    BasePerkType | OffensivePerk | DefensivePerk | AbilityPerk | null;
  // Pet types this pet's abilities never activate on (e.g. Fly ignores a
  // fainting Zombie Fly).
  doesNotActivate?: string[];
  description: string | ((level: number) => string);
};

export type PetTooltip = Omit<StaticPet, "abilities" | "description"> & {
  abilities: AbilityData[];
  description: string;
};

// One shop tier of a pack. `PackData.tier[0]` is tier 1.
export type PackTier = Readonly<{
  pets: readonly PetTooltip[];
  foods: readonly FoodType[];
}>;

// Tags spec. Never saved: worked out from the pets' tags when a pack is built.
export type TagOverview = Readonly<{
  // Super tags across the whole pack.
  superTags: number;
  // How many pets in each tier have each archetype. Index 0 is tier 1.
  tierBreakdown: readonly Readonly<Partial<Record<Tag, number>>>[];
}>;

// Pack spec. `foods` is FoodType where the spec writes ShopFood, which is the
// in-shop item and holds no food definition.
export type PackData = Readonly<{
  name: string;
  // Pet ID whose sprite stands for the pack.
  icon: number;
  tier: readonly PackTier[];
  isValid: boolean;
  tagOverview: TagOverview;
}>;

// How a pack is saved and shared: pets and foods by ID (Pack spec).
export type SerializedPack = Readonly<{
  name: string;
  icon: number;
  pets: readonly number[];
  foods: readonly number[];
  isValid: boolean;
}>;

export type FoodType = {
  name: string;
  // Unique among foods. Packs store foods by ID, so it never changes.
  id: number;
  sprite: string;
  tier: number;
  foodGroup?: "apple";
  perk?: BasePerkType | OffensivePerk | DefensivePerk | AbilityPerk | null;
  isToken: boolean;
  cost?: number;
  effect?: {
    attack: number;
    health: number;
    experience: number;
    // Attack/health last until the start of next turn.
    temporary: boolean;
  };
  // Foods that pick their own random targets instead of the player choosing
  // one (e.g. Sushi). Unset means the player picks a pet to feed.
  targeting?: { random: number };
  skipsFriendAteFood?: boolean;
  // Overrides the standard "apply effect/perk to the targeted pet" behavior
  // for foods that don't fit it (e.g. Pill). Returns a new board and
  // must not mutate the one it's given.
  applyEffect?: (ctx: Partial<AbilityContext>) => void; // TODO - Consider returning AbilityResponse and switching to use ProcessChange
  description: string;
};

export type BoughtFood = {
  type: FoodType;
  multiplier: number;
};

export enum DamageType {
  UNDEFINED,
  DIRECT,
  ABILITY,
}

export enum Team {
  PLAYER,
  ENEMY,
}