import { auth } from "@/auth";
import { livesAtTurnStart } from "@/lib/game/life-regain";
import { prisma, toPrismaJson } from "@/lib/prisma";
import { getChosenName } from "@/lib/player";
import { Board } from "@/lib/board/board";
import { Battle } from "@/lib/game/battle";
import { generateShop, getUnlockedTiers, pickFrozenItems } from "@/lib/game/shop";
import { FrozenPositionsShape } from "@/lib/game/frozen-shape";
import { PET_REGISTRY, SHOP_PET_POOL } from "@/lib/pets";
import { SHOP_FOOD_POOL } from "@/lib/foods";
import { pickRandom } from "@/lib/utils/random";
import { createPet } from "@/lib/pets/pet";
import { TURN_GOLD, TROPHIES_TO_WIN } from "@/lib/rules";
import { z } from "zod";
import { PetData, Team, Trigger } from "@/lib/types";
import { EventHandler } from "@/lib/game/eventHandler";
import { BattleResult } from "@prisma/client";
import { getLastBoardState } from "@/lib/board/getLastBoardState";
import { TurnAlreadyEndedError, lockCurrentTurn } from "@/lib/game/turn-lock";

const TURN_ALREADY_ENDED = "This turn has already ended";

const EndTurnSchema = z.object({
  ...FrozenPositionsShape,
  // The turn the client is ending, so a late repeat can't end the next one.
  turnNumber: z.number().int(),
});

function buildGhostTeam(turn: number): PetData[] {
  const count = turn >= 2 ? 5 : 3;
  const unlockedTiers = getUnlockedTiers(turn);
  const pool = SHOP_PET_POOL.filter((p) => unlockedTiers.includes(p.tier));

  if (pool.length === 0) return [];

  return Array.from({ length: count }, () => {
    const petDef = pickRandom(pool);
    return createPet(petDef);
  });
}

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
  const parsed = EndTurnSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const { frozenPetPositions, frozenFoodPositions, turnNumber: endingTurnNumber } = parsed.data;

  const [game, state, previousBattle, playerName] = await Promise.all([
    prisma.game.findUnique({ where: { id: gameId } }),
    getLastBoardState(gameId),
    prisma.battle.findFirst({
      where: { gameId },
      orderBy: { createdAt: "desc" },
    }),
    getChosenName(session.user.id),
  ]);
  if (!game || game.playerId !== session.user.id) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (!state) {
    return Response.json({ error: "Game state not found" }, { status: 404 });
  }
  // Opponents see the name, so there has to be one.
  if (!playerName) {
    return Response.json({ error: "Choose a name before playing" }, { status: 403 });
  }
  if (game.status !== "ACTIVE") {
    return Response.json({ error: "This game is over" }, { status: 409 });
  }
  if (endingTurnNumber !== state.turn.turnNumber) {
    return Response.json({ error: TURN_ALREADY_ENDED }, { status: 409 });
  }

  const { lives, trophies, turnNumber } = state.turn;
  const emptyShop = { shopPets: [], shopFoods: [] };

  // End-turn fires before this turn's battle (reacting to the *previous*
  // battle's result), so its buffs help the upcoming fight.
  const board = new Board(state.board);
  const preBattleHandler = new EventHandler(board, {
    team: board,
    shop: emptyShop,
    lastBattleResult: previousBattle?.result,
  });
  preBattleHandler.activateAllFor(Trigger.end_turn);
  const preBattleBoard = board.clone();
  const submittedTeam = toPrismaJson(board.getData());
  const playerId = session.user.id;

  const [matchedSubmission = null] = await prisma.$queryRaw<
    { playerName: string; team: PetData[] }[]
  >`
    SELECT "playerName", "team" FROM "SubmittedTeam"
    WHERE "playerId" != ${session.user.id} AND "turnNumber" = ${turnNumber}
    ORDER BY
      CASE WHEN "lives" = ${lives} AND "trophies" = ${trophies} THEN 0 ELSE 1 END,
      "createdAt" ASC
    LIMIT 1
  `;

  const opponentTeam = matchedSubmission
    ? (matchedSubmission.team as PetData[])
    : buildGhostTeam(turnNumber);
  const opponentBoard = new Board(opponentTeam, Team.ENEMY);
  const opponentName = matchedSubmission?.playerName ?? null;

  const { result, steps } = new Battle(board, opponentBoard, PET_REGISTRY)
    .result;
  const newLives = result === "LOSS" ? lives - 1 : lives;
  const newTrophies = result === "WIN" ? trophies + 1 : trophies;

  const { frozenPets, frozenFoods } = pickFrozenItems(
    state.shop,
    frozenPetPositions,
    frozenFoodPositions
  );

  const generatedShop = generateShop({
    turn: turnNumber + 1,
    pack: SHOP_PET_POOL,
    foodTypes: SHOP_FOOD_POOL,
    frozenPets,
    frozenFoods,
  });

  // Start-of-turn fires right after the battle, on the pre-battle board and
  // the new turn's shop (so it can e.g. discount or stock it) — battle itself
  // stays fully ephemeral and never mutates persisted state.
  const postBattleHandler = new EventHandler(preBattleBoard, {
    ...preBattleHandler.getCtx(),
    team: preBattleBoard,
    shop: generatedShop,
  });
  postBattleHandler.activateAllFor(Trigger.start_of_turn);

  const nextBoard = postBattleHandler.playerTeam;
  const nextShop = postBattleHandler.getShop();
  const turnGoldDelta =
    preBattleHandler.getGold() + postBattleHandler.getGold();

  const gameStatus =
    newLives <= 0 ? "LOST" : newTrophies >= TROPHIES_TO_WIN ? "WON" : "ACTIVE";
  // Only turns 1 and 2 battle before the regain on turn 3, so these two results
  // say whether the player has lost a life.
  const hasLostALife = result === "LOSS" || previousBattle?.result === "LOSS";
  const nextTurnLives = livesAtTurnStart(turnNumber + 1, newLives, hasLostALife);

  const battleId = await prisma.$transaction(async (tx) => {
    // A second End Turn for this turn (a double click, another tab) waits here
    // for the first, then stops, so the turn is only played once.
    await lockCurrentTurn(tx, gameId, state.turn.id);

    // Saved with the rest so a stopped request leaves no team behind.
    // Matchmaking skips the player's own teams, so it needn't come first.
    await tx.submittedTeam.create({
      data: {
        gameId,
        playerId,
        playerName,
        turnNumber,
        lives,
        trophies,
        team: submittedTeam,
      },
    });

    const battle = await tx.battle.create({
      data: {
        gameId,
        opponentTeam: toPrismaJson(opponentTeam),
        opponentName,
        result: result ?? BattleResult.DRAW,
        steps: toPrismaJson(steps),
      },
    });

    await tx.gameTurn.update({
      where: { id: state.turn.id },
      data: { lives: newLives, trophies: newTrophies },
    });

    const newTurn = await tx.gameTurn.create({
      data: {
        gameId,
        turnNumber: turnNumber + 1,
        lives: nextTurnLives,
        trophies: newTrophies,
      },
    });

    await tx.boardState.create({
      data: {
        gameId,
        turnId: newTurn.id,
        boardState: toPrismaJson(nextBoard.getData()),
        shopState: nextShop,
        goldRemaining: TURN_GOLD + turnGoldDelta,
      },
    });

    if (gameStatus !== "ACTIVE") {
      await tx.game.update({
        where: { id: gameId },
        data: { status: gameStatus },
      });
    }

    return battle.id;
  }).catch((error) => {
    if (error instanceof TurnAlreadyEndedError) return null;
    throw error;
  });
  if (battleId === null) {
    return Response.json({ error: TURN_ALREADY_ENDED }, { status: 409 });
  }

  return Response.json({
    result,
    gameStatus,
    battleId,
    nextState: {
      board: nextBoard.getData(),
      shop: nextShop,
      gold: TURN_GOLD + turnGoldDelta,
      lives: nextTurnLives,
      trophies: newTrophies,
      turn: turnNumber + 1,
    },
  });
}
