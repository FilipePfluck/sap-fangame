import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

const TRIGGER_LIMIT = 5;

export const Snake: Readonly<StaticPet> = {
  name: "Snake",
  sprite: "/sap/Snake.png",
  tier: 6,
  baseAttack: 8,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Guard, Tag.Disruption],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.after_attack,
    relation: AbilityRelation.FRIENDLY_AHEAD,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined");
      if (ctx.enemyTeam.getLiving().length == 0) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      const hasUses = ctx.self.pet.logAndVerifyAbilityLimit(
        Trigger.after_attack,
        TRIGGER_LIMIT
      );
      if (!hasUses) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, [pickRandom(ctx.enemyTeam.getLiving())], {
        damage: { value: 5 * ctx.level },
      }).response;
    },
  }),
  description: (level: number) =>
    `Friend ahead attacks: Deal ${5 * level} damage to one random enemy. Works 5 times per battle.`,
};