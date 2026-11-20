import {
  AbilityRelation, AbilityTeam,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";

export const Otter: Readonly<StaticPet> = {
  name: "Otter",
  sprite: "/sap/otter.webp",
  tier: 1,
  baseAttack: 1,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.pet_buy,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const friends = ctx.team?.getOther(ctx.source);
      if (friends == undefined || friends.length === 0)
        return EMPTY_ABILITY_RESPONSE;
      const targets = pickN(friends, ctx.level);
      const logTargets = targets.map((p) => p.clone());
      for (const target of targets) target.addHealth(1);

      return {
        target: logTargets,
        change: "gave +1 health",
      };
    },
  }),
  description: (level: number) =>
    `Buy: Give ${numberToText[level]} random friend +1 health.`,
};
