import {
  Ability,
  AbilityContext,
  BattleAbilityContext,
  PetData,
  ShopAbilityContext,
  ShopState,
  StaticPet,
  SummonRequest,
  Trigger,
} from "@/lib/types";
import { orderByAttack, sortByAttack } from "@/lib/utils/random";
import { compactApiBoard } from "@/lib/game/merge";
import { friendSummonedCandidates } from "@/lib/game/friend-summoned";
import { friendAheadAbility } from "@/lib/game/pet";
import { getAbility } from "@/lib/pets/ability";
import { triggerEffect } from "@/lib/perks/trigger-functions";
import { addLevelUpReward } from "@/lib/game/shop";
import { isTriggerPerk } from "@/lib/game/perk";
import { Board, PetReference } from "@/lib/game/board";
import { BattleResult } from "@/lib/game/battle";

// TODO - Order shop abilities through a shared queue manager (supporting dynamic
// updates) and remove the per-function orderByAttack sorting below.

export type ShopAbilityResult = {
  board: (PetData | null)[];
  shop: ShopState;
  goldDelta: number;
};

type FriendBoughtAbility = Extract<Ability, { trigger: Trigger.friend_bought }>;

function cloneShop(shop: ShopState): ShopState {
  return {
    shopPets: shop.shopPets.map((p) => ({ ...p })),
    shopFoods: shop.shopFoods.map((f) => ({ ...f })),
  };
}

function createShopContext(
  self: PetData,
  selfIndex: number,
  board: (PetData | null)[],
  shop: ShopState,
  gold: { delta: number },
  justStocked: Set<object>,
  lastBattleResult?: "WIN" | "DRAW" | "LOSS",
  boughtPet?: StaticPet
): ShopAbilityContext {
  return {
    self,
    selfIndex,
    board,
    shop,
    level: self.level,
    gold,
    justStocked,
    lastBattleResult,
    boughtPet,
  };
}

function clearTempStats(pet: PetData): void {
  if (pet.tempAttack) pet.attack -= pet.tempAttack;
  if (pet.tempHealth) pet.health -= pet.tempHealth;
  delete pet.tempAttack;
  delete pet.tempHealth;
}

export function fireShopAbility(
  trigger: Trigger.sell | Trigger.buy | Trigger.level_up,
  pet: PetData,
  petIndex: number,
  board: (PetData | null)[],
  shop: ShopState,
  petRegistry: Record<string, StaticPet>
): ShopAbilityResult {
  const def = petRegistry[pet.type];
  const ability = getAbility(def, trigger);
  if (!ability) {
    return { board: [...board], shop, goldDelta: 0 };
  }

  const newBoard = [...board];
  const newShop = cloneShop(shop);
  const gold = { delta: 0 };

  ability.fn(
    createShopContext(pet, petIndex, newBoard, newShop, gold, new Set())
  );
  return { board: newBoard, shop: newShop, goldDelta: gold.delta };
}

export type LevelUpOptions = {
  rewardTier: number;
  rewardPool: StaticPet[];
  petRegistry: Record<string, StaticPet>;
  // False when merging two level-2 pets; defaults to true.
  earnsReward?: boolean;
};

// The one place a shop level-up is resolved (buying into a merge, merging,
// food experience): the pet fires its level-up ability at its old level,
// then a level-up reward is stocked unless `earnsReward` is false.
export function resolveLevelUp(
  board: (PetData | null)[],
  shop: ShopState,
  index: number,
  oldLevel: number,
  { rewardTier, rewardPool, petRegistry, earnsReward = true }: LevelUpOptions
): ShopAbilityResult {
  const result = fireShopAbility(
    Trigger.level_up,
    { ...board[index]!, level: oldLevel },
    index,
    board,
    shop,
    petRegistry
  );
  if (earnsReward) {
    result.shop = addLevelUpReward(result.shop, rewardTier, rewardPool);
  }
  return result;
}

// Resolves every pet that leveled up from experience between `before` and
// `after` (food, Flounder), matching pets by board position.
export function resolveExperienceLevelUps(
  before: (PetData | null)[],
  after: (PetData | null)[],
  shop: ShopState,
  options: LevelUpOptions
): ShopAbilityResult {
  let result: ShopAbilityResult = { board: [...after], shop, goldDelta: 0 };
  for (let i = 0; i < after.length; i++) {
    const oldLevel = before[i]?.level;
    const pet = result.board[i];
    if (!pet || oldLevel === undefined || pet.level <= oldLevel) continue;

    const leveled = resolveLevelUp(result.board, result.shop, i, oldLevel, options);
    result = { ...leveled, goldDelta: result.goldDelta + leveled.goldDelta };
  }
  return result;
}

export function fireStartOfTurn(board: Board, shop: ShopState) {
  shop = cloneShop(shop);
  const ctx: Partial<AbilityContext> = {
    team: board,
    shop,
    inShop: true,
    gold: { delta: 0 },
  };

  board.getLiving().forEach(p => {
    p.clearTemporaryStats();
    p.clearAbilityActivation();
  });

  fireAllTriggers(
    board.getAnyAbilityFor(Trigger.start_of_turn),
    Trigger.start_of_turn,
    ctx
  );

  return { board, shop, goldDelta: ctx.gold?.delta ?? 0 };
}

export function fireEndOfTurn(board: Board, shop: ShopState, lastBattleResult: BattleResult) {
  shop = cloneShop(shop);
  const ctx: Partial<AbilityContext> = {
    team: board,
    shop,
    inShop: true,
    gold: { delta: 0 },
    lastBattleResult: lastBattleResult,
  };

  fireAllTriggers(
    board.getAnyAbilityFor(Trigger.end_turn),
    Trigger.end_turn,
    ctx
  );

  return { board, shop, goldDelta: ctx.gold?.delta ?? 0 };
}

// Fires the pet at `boardPosition`'s "faint" ability in the shop (used by
// Pill). Faint abilities expect a compacted battle team, so the board is
// compacted just to get correct neighbor/selfIndex math (e.g. Badger's
// splash) — any summon() lands back in the vacated board slot.
export function fireShopFaint(
  board: (PetData | null)[],
  boardPosition: number,
  petRegistry: Record<string, StaticPet>
): (PetData | null)[] {
  // Faint abilities can buff other pets in place, so work on copies.
  let newApiBoard = [...board];
  const pet = newApiBoard[boardPosition];
  if (!pet) return newApiBoard;

  const def = petRegistry[pet.type];
  const compacted = compactApiBoard(newApiBoard);
  const selfIndex = compacted.indexOf(pet);

  newApiBoard[boardPosition] = null;
  const summonRequests: SummonRequest[] = [];

  const context = (self: PetData): BattleAbilityContext => ({
    self,
    selfIndex: compacted.indexOf(self),
    team: compacted,
    enemyTeam: [],
    level: self.level,
    summonRequests,
    hurtPets: [],
    petRegistry,
    inShop: true,
  });

  getAbility(def, Trigger.faint)?.fn(context(pet));

  if (isTriggerPerk(pet.perk) && pet.perk.trigger === Trigger.faint) {
    const summonRequest = triggerEffect(pet.perk, { self: pet }).summonRequest;
    if (summonRequest) {
      summonRequests.push({ pet: summonRequest, afterIndex: selfIndex });
    }
  }

  const behind = compacted[selfIndex + 1];
  const friendAheadFaints = friendAheadAbility(
    behind,
    Trigger.friend_ahead_faints,
    petRegistry
  );
  if (friendAheadFaints) friendAheadFaints(context(behind));

  // Pill frees one slot, so any later summon requests are flung. There is no
  // opposing team in the shop, so summons for it are dropped.
  for (const request of summonRequests) {
    if (request.onEnemyTeam) continue;
    if (newApiBoard[boardPosition] !== null) break;
    newApiBoard[boardPosition] = request.pet;
    if (request.skipsFriendSummoned) continue;
    newApiBoard = fireShopFriendSummoned(
      newApiBoard,
      boardPosition,
      petRegistry
    );
  }

  return newApiBoard;
}

// Fires "friend-summoned" for every other pet on the board when a pet is
// freshly placed in the shop (i.e. bought into an empty/opened slot, not
// merged into an existing pet — merging levels up a pet, it doesn't summon
// a new one). Reuses the battle-ability context shape/compaction, matching
// how fireShopFaint bridges battle-only triggers into the shop.
export function fireShopFriendSummoned(
  board: (PetData | null)[],
  summonedBoardPosition: number,
  petRegistry: Record<string, StaticPet>
): (PetData | null)[] {
  const newBoard = [...board];
  const summonedPet = newBoard[summonedBoardPosition];
  if (!summonedPet) return newBoard;

  const compacted = compactApiBoard(newBoard);
  const summonedIndex = compacted.indexOf(summonedPet);
  const candidates = friendSummonedCandidates(
    compacted,
    summonedIndex,
    petRegistry
  );

  // Same-trigger pets fire highest-attack first (ties random), matching the
  // battle engine's ability-order rule.
  for (const { pet, ability } of orderByAttack(
    candidates,
    (c) => c.pet.attack
  )) {
    const ctx: BattleAbilityContext = {
      self: pet,
      selfIndex: compacted.indexOf(pet),
      team: compacted,
      enemyTeam: [],
      level: pet.level,
      summonRequests: [],
      hurtPets: [],
      summonedIndex,
      petRegistry,
      inShop: true,
    };
    ability.fn(ctx);
  }

  return newBoard;
}

export function fireAllTriggers(
  pets: PetReference[],
  trigger: Trigger,
  ctx: Partial<AbilityContext>
) {
  while (pets.length > 0) {
    pets.sort((a, b) => sortByAttack(a.pet, b.pet));
    const locatedPet = pets.pop();
    if (locatedPet == undefined) break;


    const pet = locatedPet.pet;
    const fullCtx: AbilityContext = {
      ...ctx,
      self: pet,
      level: pet.getLevel(),
      faintedIndex: locatedPet.index,
    };
    if (pet.hasAbility(trigger)) pet.getAbilities()?.get(trigger)?.fn(fullCtx);

    const perk = pet.getPerk();
    if (perk == null) continue;
    if (!isTriggerPerk(perk)) continue;
    if (perk.trigger !== trigger) continue;

    triggerEffect(perk, fullCtx);
  }
}

export function fireTrigger(trigger: Trigger, ctx: Partial<AbilityContext>) {
  if (ctx.team == undefined) throw new Error("Board not found");
  const petReference = ctx.team.getAbilityFor(trigger);

  for (const { pet } of orderByAttack(petReference, (job) =>
    job.pet.getAttack()
  )) {
    const fullCtx: AbilityContext = {
      ...ctx,
      self: pet,
      level: pet.getLevel(),
      targets: ctx.bought?.food?.fed,
    };
    pet.getAbilities().get(trigger)?.fn(fullCtx);
  }
}

export function fireShopFriendBought(
  boughtPet: StaticPet,
  board: (PetData | null)[],
  shop: ShopState,
  petRegistry: Record<string, StaticPet>
): ShopAbilityResult {
  const currentBoard = [...board];
  const currentShop = cloneShop(shop);
  const gold = { delta: 0 };
  const justStocked = new Set<object>();
  const listeners: {
    pet: PetData;
    index: number;
    ability: FriendBoughtAbility;
  }[] = [];
  for (let i = 0; i < currentBoard.length; i++) {
    const pet = currentBoard[i];
    const ability = pet
      ? getAbility(petRegistry[pet.type], Trigger.friend_bought)
      : undefined;
    if (!pet || pet.health <= 0 || !ability) continue;
    listeners.push({ pet, index: i, ability });
  }
  for (const { pet, index, ability } of orderByAttack(
    listeners,
    (job) => job.pet.attack
  )) {
    ability.fn(
      createShopContext(
        pet,
        index,
        currentBoard,
        currentShop,
        gold,
        justStocked,
        undefined,
        boughtPet
      )
    );
  }

  return { board: currentBoard, shop: currentShop, goldDelta: gold.delta };
}