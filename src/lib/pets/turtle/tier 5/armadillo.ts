import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Armadillo: Readonly<StaticPet> = {
  name: "Armadillo",
  sprite: "/sap/Armadillo.webp",
  tier: 5,
  baseAttack: 4,
  baseHealth: 8,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined");
      const targets = [...ctx.team.getLiving(), ...ctx.enemyTeam.getLiving()];
      for (const target of targets) target.addHealth(8 * ctx.level);

      return {
        target: targets,
        change: `gave ${ctx.level * 8} health`,
      };
    },
  }),
  description: (level: number) =>
    `Start of battle: Give ALL pets +${8 * level} health.`,
};