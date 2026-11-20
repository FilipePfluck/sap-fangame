import { AbilityRelation, AbilityTeam, PetData, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";

export const Fish: Readonly<StaticPet> = {
  name: "Fish",
  sprite: "/sap/fish.webp",
  tier: 1,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.level_up,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    // ctx.level is the OLD level (before level-up) — see fireShopAbility call sites.
    // lvl1 fish levels up → ctx.level=1 → +1/+1 to 2 friends
    // lvl2 fish levels up → ctx.level=2 → +2/+2 to 2 friends
    fn: (ctx) => {
      if (ctx.team == undefined) throw new Error("Expected team to be defined");
      const friends = ctx.team.getOther(ctx.source);
      const targets = pickN(friends, 2);
      const logTargets = targets.map((p) => p.clone());
      for (const target of targets) target.addStats([ctx.level, ctx.level]);

      return {
        target: logTargets,
        change: `gave +${ctx.level}/+${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    level >= 3
      ? "No ability."
      : `Level up: Give two friends +${level} attack and +${level} health.`,
};
