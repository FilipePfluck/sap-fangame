"use server";

import { prisma } from "@/lib/prisma";
import { requireNamedPlayer } from "@/lib/player";
import { redirect } from "next/navigation";
import { STARTING_LIVES, TURN_GOLD } from "@/lib/rules";
import { generateShop } from "@/lib/game/shop";
import { SHOP_PET_POOL } from "@/lib/pets";
import { SHOP_FOOD_POOL } from "@/lib/foods";

export async function startGame() {
  const playerId = await requireNamedPlayer();

  const existing = await prisma.game.findFirst({
    where: { playerId, status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
  });
  if (existing) redirect(`/arena/${existing.id}`);

  const shop = generateShop({ turn: 1, pack: SHOP_PET_POOL, foodTypes: SHOP_FOOD_POOL });
  const game = await prisma.game.create({
    data: {
      playerId,
      turns: { create: { turnNumber: 1, lives: STARTING_LIVES, trophies: 0 } },
    },
    include: { turns: true },
  });
  await prisma.boardState.create({
    data: {
      gameId: game.id,
      turnId: game.turns[0].id,
      boardState: [null, null, null, null, null],
      shopState: shop,
      goldRemaining: TURN_GOLD,
    },
  });
  redirect(`/arena/${game.id}`);
}
