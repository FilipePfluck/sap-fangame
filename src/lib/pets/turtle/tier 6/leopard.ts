import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Leopard: Readonly<StaticPet> = {
  name: "Leopard",
  sprite: "/sap/leopard.webp",
  tier: 6,
  baseAttack: 10,
  baseHealth: 4,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team");
      return new ProcessChange(
        ctx,
        pickN(ctx.enemyTeam.getLiving(), ctx.level),
        { damage: { value: Math.floor(ctx.self.pet.getAttack() * 0.5) } }
      ).response;
    },
  }),
  description: (level: number) =>
    `Start of battle: Deal 50% attack damage to ${numberToText[level]} random enemy.`,
};
