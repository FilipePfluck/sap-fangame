import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Crab: Readonly<StaticPet> = {
  name: "Crab",
  sprite: "/sap/crab.webp",
  tier: 2,
  baseAttack: 4,
  baseHealth: 1,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friendly = ctx.team.getOther(ctx.source.pet);
      if (friendly.length == 0) return EMPTY_ABILITY_RESPONSE;
      const healthiest = friendly.reduce((p, healthiest) =>
        p.getHealth() > healthiest.getHealth() ? p : healthiest
      );
      const healthGain = Math.floor(healthiest.getHealth() * 0.25 * ctx.level);
      const logTarget = [ctx.source.pet.clone()];
      ctx.source.pet.addHealth(healthGain);

      return {
        target: logTarget,
        change: `gained ${healthGain} from ${healthiest.toString()}`,
      };
    },
  }),
  description: (level: number) =>
    `Start of battle: Gain health equal to ${level * 25}% of the most healthy friend.`,
};
