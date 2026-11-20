import { auth } from "@/auth";
import { prisma, toPrismaJson } from "@/lib/prisma";
import { getLastBoardState } from "@/lib/game/board";
import { PET_REGISTRY, SHOP_PET_POOL } from "@/lib/pets";
import { applyFrozenFlags, getRewardTier } from "@/lib/game/shop";
import { FrozenPositionsShape } from "@/lib/game/frozen-shape";
import {
  fireShopFriendBought,
  fireShopFriendSummoned,
  fireTrigger,
  resolveLevelUp,
} from "@/lib/game/shop-ability";
import { getPetCost } from "@/lib/game/costs";
import { createPet } from "@/lib/game/pet";
import { z } from "zod";
import { AbilityContext, ApiBoard, ShopState, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { EMPTY_SHOP } from "@/__tests__/helpers";

const BuyPetSchema = z.object({
  shopPosition: z.number().int().min(0).max(9),
  boardPosition: z.number().int().min(0).max(4),
  ...FrozenPositionsShape,
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ gameId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { gameId } = await params;

  const body = await request.json().catch(() => null);
  const parsed = BuyPetSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const {
    shopPosition,
    boardPosition,
    frozenPetPositions,
    frozenFoodPositions,
  } = parsed.data;
  const [game, state] = await Promise.all([
    prisma.game.findUnique({ where: { id: gameId } }),
    getLastBoardState(gameId),
  ]);
  if (!game || game.playerId !== session.user.id) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (!state) {
    return Response.json({ error: "Game state not found" }, { status: 404 });
  }
  const shopNow = applyFrozenFlags(
    state.shop,
    frozenPetPositions,
    frozenFoodPositions
  );

  const shopPet = shopNow.shopPets[shopPosition];
  if (!shopPet) {
    return Response.json({ error: "Invalid shop position" }, { status: 400 });
  }

  const cost = getPetCost(shopPet);
  if (state.goldRemaining < cost) {
    return Response.json({ error: "Not enough gold" }, { status: 400 });
  }

  const petDef = PET_REGISTRY[shopPet.type];
  if (!petDef) {
    return Response.json({ error: "Unknown pet type" }, { status: 400 });
  }

  const freshPet = createPet(petDef, shopPet.tempHealthBonus);

  let board = new Board(state.board);
  const response = board.buy(freshPet, boardPosition);

  if (response.error)
    return Response.json({ error: response.error }, { status: 400 });

  // Buying one half of a chained level-up reward removes the other half.
  const newShopPets = shopNow.shopPets.filter(
    (p, i) =>
      i !== shopPosition && !(shopPet.chainId && p.chainId === shopPet.chainId)
  );
  let currentShop: ShopState = {
    shopPets: newShopPets,
    shopFoods: shopNow.shopFoods,
  };

  let extraGold = 0;

  // Buying pets directly onto the board also counts as summoning
  let newBoardData = board.getData();
  // TODO - Move abilities to  fire with more generic context to allow creating a queue of triggers to loop through and fire as needed
  if (response.wasSummoned)
    newBoardData = fireShopFriendSummoned(
      newBoardData,
      boardPosition,
      PET_REGISTRY
    );

  const boughtPet = board.getByIndex(boardPosition);
  if (!boughtPet) throw new Error("Pet bought but not added to Board");
  // Fires Buy trigger on new pet
  fireTrigger(Trigger.pet_buy, { source: boughtPet, level: boughtPet.getLevel(), team: board, shop: currentShop });

  // Fires Friend Bought trigger
  const friendBoughtResult = fireShopFriendBought(
    petDef,
    newBoardData,
    currentShop,
    PET_REGISTRY
  );
  newBoardData = friendBoughtResult.board;
  currentShop = friendBoughtResult.shop;
  extraGold += friendBoughtResult.goldDelta;

  // TODO - Remove remaking Board as this gets rewritten to mutate the original data by each function; and ideally abstract into a class
  // where the input is the initial state and then the updated state is provided along with changes instead of this logic ALL being in route
  board = new Board(newBoardData);
  const pet = board.getByIndex(boardPosition);
  if (pet == null) throw new Error("Expected pet to be defined");

  if (response.levelUpReward) {
    const ctx: AbilityContext = {
      team: board,
      shop: currentShop,
      source: pet,
      level: pet.getLevel()
    }
    resolveLevelUp(ctx,
      {
        rewardTier: getRewardTier(state.turn.turnNumber),
        rewardPool: SHOP_PET_POOL,
        petRegistry: PET_REGISTRY,
      }
    );
    newBoardData = ctx.team!.getData();
    currentShop = ctx.shop ?? EMPTY_SHOP;
    extraGold += ctx.gold?.delta ?? 0;
  }

  const boardState = await prisma.boardState.create({
    data: {
      gameId,
      turnId: state.turnId,
      boardState: toPrismaJson(newBoardData),
      shopState: currentShop,
      goldRemaining: state.goldRemaining - cost + extraGold,
    },
  });

  return Response.json({
    board: boardState.boardState,
    shop: boardState.shopState,
    gold: boardState.goldRemaining,
  });
}
