import { FoodType, Trigger } from "@/lib/types";
import { EventHandler } from "@/lib/game/eventHandler";

export const Pill: FoodType = {
  name: "Pill",
  sprite: "/sap/pill.png",
  tier: 2,
  isToken: false,
  cost: 1,
  skipsFriendAteFood: true,
//  effect: { logEvent: { event: Trigger.faint } },
  applyEffect: (ctx) => {
    if (ctx.team == undefined) throw new Error("Expected team to be defined");
    if (!ctx.targets || !ctx.targets[0]) throw new Error("Expected first target to be defined");
    ctx.targets[0].logEvent(Trigger.faint);
    new EventHandler(ctx.team, ctx).fireAllStoredTriggers();
  },
  description: "Make one pet faint. Always on sale!",
};
