import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

export const Blowfish: Readonly<StaticPet> = {
  name: "Blowfish",
  sprite: "/sap/Blowfish.png",
  tier: 4,
  baseAttack: 3,
  baseHealth: 6,
  isToken: false,
  tags: [Tag.Hurt, Tag.Disruption],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined)
        return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
      const target = pickRandom(ctx.enemyTeam.getLiving());
      if (!target) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
      return new ProcessChange(ctx, [target], {
        damage: { value: 3 * ctx.level },
      }).response;
    },
  }),
  description: (level: number) =>
    `Hurt: Deal ${3 * level} damage to one random enemy.`,
};