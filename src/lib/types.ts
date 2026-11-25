import {
  BasePerkType,
  DefensivePerk,
  OffensivePerk,
  TriggerPerk,
} from "@/lib/game/perk";
import { PetInstance } from "@/lib/game/pet";
import { Board } from "@/lib/game/board";

export type PetData = {
  type: string;
  attack: number;
  health: number;
  maxAttack: number;
  maxHealth: number;
  perk: BasePerkType | OffensivePerk | DefensivePerk | TriggerPerk | null;
  xp: number;
  // TODO - Retrofit tests to remove "optional" tag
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

export type BuyResponse = {
  success: boolean;
  wasSummoned: boolean;
  levelUpReward: boolean;
  error?: Error;
};

export type ApiBoard = (PetData | null)[];

export type ShopState = {
  shopPets: ShopPet[];
  shopFoods: ShopFood[];
};

export type BattleStep = {
  attackerTeam: PetData[];
  defenderTeam: PetData[];
  description: string;
};

export type SummonOptions = {
  // Summon at the front of the opposing team instead of the summoner's own.
  onEnemyTeam?: boolean;
  // Skip friends' "friend summoned" abilities for this summon.
  skipsFriendSummoned?: boolean;
  // Keep the summon queued until its team has room, instead of flinging it.
  waitsForSpace?: boolean;
};

export type SummonRequest = SummonOptions & {
  pet: PetData;
  afterIndex: number;
};

// Ability contexts carry only data. Anything an ability *does* with that data
// lives on BattleActions / ShopActions (lib/game/ability-actions), which are
// instantiated from the context.
export type AbilityContext = {
  // Pet that emitted the event (ex: Hurt)
  source: PetInstance;
  sourceIndex?: number;

  // Level ability called at is not necessarily determined by self
  level: number;

  // Pet activating an ability
  self: PetInstance;
  selfIndex: number;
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
    pet?: StaticPet;
    food?: BoughtFood;
  };
  lastBattleResult?: "WIN" | "DRAW" | "LOSS";

  // If this ability was forcibly activated by another pet, rather than by it's own trigger
  // Ex: Tiger, Anubis
  externallyActivated?: boolean;
};

export enum Trigger {
  sell,
  // TODO - Verify if buy refers to pets, foods, or both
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
  target: PetInstance[];
  // TODO - This should be updated to perform more than logging
  change: string;
};

export const EMPTY_ABILITY_RESPONSE: AbilityResponse = {
  target: [],
  change: "No-op ability",
};

export type AbilityData = Pick<Ability, "trigger">;

export type StaticPet = {
  name: string;
  sprite: string;
  tier: number;
  baseAttack: number;
  baseHealth: number;
  isToken: boolean;
  abilities: Map<Trigger, Ability>;
  innatePerk?:
    BasePerkType | OffensivePerk | DefensivePerk | TriggerPerk | null;
  // Pet types this pet's abilities never activate on (e.g. Fly ignores a
  // fainting Zombie Fly).
  doesNotActivate?: string[];
  description: string | ((level: number) => string);
};

export type PetTooltip = Omit<StaticPet, "abilities" | "description"> & {
  abilities: AbilityData[];
  description: string;
};

export type FoodApplyContext = {
  board: Board;
  index?: number;
  petRegistry: Record<string, StaticPet>;
};

export type FoodType = {
  name: string;
  sprite: string;
  tier: number;
  foodGroup?: "apple";
  perk?: BasePerkType | OffensivePerk | DefensivePerk | TriggerPerk | null;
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
  applyEffect?: (ctx: FoodApplyContext) => Board;
  description: string;
};

export type BoughtFood = {
  type: FoodType;
  multiplier: number;
  fed: PetInstance[];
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