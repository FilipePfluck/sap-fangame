import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import {
  createAbilityMap,

} from "@/lib/pets/ability";
import { pickN } from "@/lib/utils/random";

const TRIGGER_LIMIT = 3;

export const Rabbit: Readonly<StaticPet> = {
  name: "Rabbit",
  sprite: "/sap/Rabbit.webp",
  tier: 3,
  baseAttack: 1,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    source: { relation: AbilityRelation.FRIENDLY, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (!ctx.targets) throw new Error("Target not found");

      const timesActivated = ctx.source.getAbilityActivation(
        Trigger.ate_food
      );
      if (timesActivated >= TRIGGER_LIMIT) return EMPTY_ABILITY_RESPONSE;

      const targets = pickN(ctx.targets, TRIGGER_LIMIT - timesActivated);
      const logTargets = targets.map((p) => p.clone());
      for (const target of targets) target.addHealth(ctx.level);
      ctx.source.logAbilityActivated(Trigger.ate_food, targets.length);

      return {
        target: logTargets,
        change: `gave +${ctx.level} health`,
      };
    },
  }),
  description: (level: number) =>
    `Friendly ate food: Give them +${level} health. Works 3 times per turn.`,
};
