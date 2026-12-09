import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

export const Rhino: Readonly<StaticPet> = {
  name: "Rhino",
  sprite: "/sap/rhino.png",
  tier: 5,
  baseAttack: 6,
  baseHealth: 7,
  isToken: false,
  tags: [Tag.Disruption],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.knock_out,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team");
      const target = ctx.enemyTeam.front()[0];
      if (target == undefined) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
      const isTier1 = ctx.enemyTeam.getPetRegistry()[target.getType()]?.tier === 1;
      const damage = (isTier1 ? 8 : 4) * ctx.level;

      return new ProcessChange(ctx, [target], {
        damage: { value: damage },
      }).response;
    },
  }),
  description: (level: number) =>
    `Knock out: Deal ${4 * level} damage to the first enemy. Double against Tier 1 Pets.`,
};
