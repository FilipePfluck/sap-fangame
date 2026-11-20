import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";

export const Penguin: Readonly<StaticPet> = {
  name: "Penguin",
  sprite: "/sap/Penguin.png",
  tier: 4,
  baseAttack: 2,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.team == undefined) throw new Error("Expected team to exist");
      const validTargets = ctx.team
        .getOther(ctx.source)
        .filter((p) => p.getLevel() > 1);
      const targets = pickN(validTargets, 2);
      const logTargets = targets.map((p) => p.clone());
      for (const friend of targets) friend.addStats([ctx.level, ctx.level]);

      return {
        target: logTargets,
        change: `gained ${ctx.level}/${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Start of turn: Give two level 2 or higher friends +${level} attack and +${level} health.`,
};