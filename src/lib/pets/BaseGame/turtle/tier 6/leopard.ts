import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Leopard: Readonly<StaticPet> = {
  name: "Leopard",
  id: 56,
  sprite: "/sap/leopard.png",
  tier: 6,
  baseAttack: 10,
  baseHealth: 4,
  isToken: false,
  tags: [Tag.Disruption],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team");
      return new ProcessChange(
        ctx,
        pickN(ctx.enemyTeam.getLiving(), ctx.level),
        { damage: { value: Math.floor(ctx.self.pet.getAttack() * 0.5) } }
      );
    },
  }),
  description: (level: number) =>
    `Start of battle: Deal 50% attack damage to ${numberToText[level]} random enemy.`,
};
