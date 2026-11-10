import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Armadillo: Readonly<StaticPet> = {
  name: "Armadillo",
  id: 41,
  sprite: "/sap/Armadillo.png",
  tier: 5,
  baseAttack: 4,
  baseHealth: 8,
  isToken: false,
  tags: [Tag.Hurt],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined");
      return new ProcessChange(
        ctx,
        [...ctx.team.getLiving(), ...ctx.enemyTeam.getLiving()],
        { stats: { value: [0, 8 * ctx.level] } }
      );
    },
  }),
  description: (level: number) =>
    `Start of battle: Give ALL pets +${8 * level} health.`,
};