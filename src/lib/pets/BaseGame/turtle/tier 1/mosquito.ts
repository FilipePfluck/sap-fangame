import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Mosquito: Readonly<StaticPet> = {
  name: "Mosquito",
  sprite: "/sap/mosquito.png",
  tier: 1,
  baseAttack: 2,
  baseHealth: 2,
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
        { damage: { value: 1 } }
      ).response;
    },
  }),
  description: (level: number) =>
    `Start of battle: Deal 1 damage to ${numberToText[level]} random enemies.`,
};
