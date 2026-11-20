import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { livingPets } from "@/lib/utils/combat";
import { createAbilityMap } from "@/lib/pets/ability";

export const Mammoth: Readonly<StaticPet> = {
  name: "Mammoth",
  sprite: "/sap/Mammoth.png",
  tier: 6,
  baseAttack: 4,
  baseHealth: 12,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.team == undefined) throw new Error("Expected team to be defined");
      const targets = ctx.team.getOther(ctx.source);
      const logTargets = targets.map(p => p.clone());
      for (const friend of targets) friend.addStats([ 2 * ctx.level, 2 * ctx.level ]);

      return {
        target: logTargets,
        change: `gave +${ctx.level * 2}/${ctx.level * 2}`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Give all friends +${2 * level} attack and +${2 * level} health.`,
};