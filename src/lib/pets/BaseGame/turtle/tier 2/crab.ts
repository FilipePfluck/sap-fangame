import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Crab: Readonly<StaticPet> = {
  name: "Crab",
  id: 11,
  sprite: "/sap/crab.png",
  tier: 2,
  baseAttack: 4,
  baseHealth: 1,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const friendly = ctx.team.getOther(ctx.source.pet);
      if (friendly.length == 0) return [];
      const healthiest = friendly.reduce((p, healthiest) =>
        p.getHealth() > healthiest.getHealth() ? p : healthiest
      );
      const healthGain = Math.floor(healthiest.getHealth() * 0.25 * ctx.level);

      return new ProcessChange({
        stats: { value: [0, healthGain] },
      }, [ctx.self.pet], ctx);
    },
  }),
  description: (level: number) =>
    `Start of battle: Gain health equal to ${level * 25}% of the most healthy friend.`,
};
