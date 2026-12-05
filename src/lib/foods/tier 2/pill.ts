import { FoodType } from "@/lib/types";

export const Pill: FoodType = {
  name: "Pill",
  sprite: "/sap/pill.webp",
  tier: 2,
  isToken: false,
  cost: 1,
  skipsFriendAteFood: true,
  // TODO - Reimplement
  // applyEffect: (ctx) => fireShopFaint(ctx.board, ctx.boardPosition, ctx.petRegistry),
  description: "Make one pet faint. Always on sale!",
};
