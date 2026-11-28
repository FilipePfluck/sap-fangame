import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Flamingo: Readonly<StaticPet> = {
  name: "Flamingo",
  sprite: "/sap/Flamingo.png",
  tier: 2,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.source.index == undefined) throw new Error("Index not defined for fainting pet");
      const targets = ctx.team.allBehind(ctx.source.index).slice(0, 2);
      for (const friend of targets) friend.addStats([ctx.level, ctx.level]);

      return {
        target: targets,
        change: `gave +${ctx.level}/${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Give the two nearest friends behind +${level} attack and +${level} health.`,
};