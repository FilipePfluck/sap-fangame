import {
  Ability,
  AbilityContext,
  PetData,
  ShopState,
  StaticPet,
  SummonRequest,
  Trigger,
} from "@/lib/types";
import { orderByAttack, sortAscending } from "@/lib/utils/random";
import { compactApiBoard } from "@/lib/game/merge";
import { friendSummonedCandidates } from "@/lib/game/friend-summoned";
import { getAbility } from "@/lib/pets/ability";
import { triggerEffect } from "@/lib/perks/trigger-functions";
import { addLevelUpReward } from "@/lib/game/shop";
import { isTriggerPerk } from "@/lib/game/perk";
import { Board, PetReference } from "@/lib/game/board";
import { BattleResult } from "@/lib/game/battle";
import { EMPTY_SHOP } from "@/__tests__/helpers";
import { MAX_TEAM_SIZE } from "@/lib/game/rules";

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

export type LevelUpOptions = {
  rewardTier: number;
  rewardPool: StaticPet[];
  petRegistry: Record<string, StaticPet>;
  // False when merging two level-2 pets; defaults to true.
  earnsReward?: boolean;
};

export function resolveLevelUp(
  ctx: AbilityContext,
  { rewardTier, rewardPool, earnsReward = true }: LevelUpOptions
) {
  // Reference the previous level for level-up abilities
  ctx.level -= 1;
  fireTrigger(Trigger.level_up, ctx);
  ctx.shop = ctx.shop ?? EMPTY_SHOP;
  if (earnsReward) ctx.shop = addLevelUpReward(ctx.shop, rewardTier, rewardPool);
}

// Resolves every pet that leveled up from experience between `before` and
// `after` (food, Flounder), matching pets by board position.
// TODO - Move this to be on PetInstance as part of "leveling" and logged, rather than handled in this odd manner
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

export function fireAllTriggers(
  pets: PetReference[],
  trigger: Trigger,
  ctx: Partial<AbilityContext>
) {
  while (pets.length > 0) {
    pets.sort((a, b) => sortAscending(a.pet.getAttack(), b.pet.getAttack()));
    const locatedPet = pets.pop();
    if (locatedPet == undefined) break;


    const pet = locatedPet.pet;
    const fullCtx: AbilityContext = {
      ...ctx,
      source: pet,
      level: pet.getLevel(),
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
    ctx.source = pet;
    ctx.level = pet.getLevel();
    ctx.targets = ctx.bought?.food?.fed
    pet.getAbilities().get(trigger)?.fn(ctx as AbilityContext);
  }
}
