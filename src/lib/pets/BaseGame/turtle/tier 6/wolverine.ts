import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

const FRIENDS_HURT_PER_ACTIVATION = 4;
// Modulus goes from 0 - MAX_VALUE - 1; we want to count from 1 to MAX_VALUE
const OFFSET = 1;

export const Wolverine: Readonly<StaticPet> = {
  name: "Wolverine",
  sprite: "/sap/Wolverine.png",
  tier: 6,
  baseAttack: 5,
  baseHealth: 7,
  isToken: false,
  tags: [Tag.Hurt],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      // Every hurt counts, including several on the same friend. Only a Tiger
      // repeat skips counting: it replays the hurt that was just counted.
      const friendsHurt = ctx.externallyActivated
        ? ctx.self.pet.getAbilityActivation(Trigger.hurt)
        : ctx.self.pet.logAbilityActivated(Trigger.hurt);

      const counter = (friendsHurt % FRIENDS_HURT_PER_ACTIVATION) + OFFSET;
      if (counter != FRIENDS_HURT_PER_ACTIVATION)
        return {
          targets: [],
          source: ctx.self,
          change: {
            progress: {
              required: FRIENDS_HURT_PER_ACTIVATION,
              current: counter,
            },
          },
        };

      // If hurt in shop, the triggers increment but the enemy does not exist
      if (ctx.enemyTeam == undefined) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

      return new ProcessChange(ctx, ctx.enemyTeam.getLiving(), {
        reduce: { value: 3 * ctx.level, stat: "HEALTH", type: "FLAT" },
      }).response;
    },
  }),
  description: (level: number) =>
    `Four friends hurt: Remove ${3 * level} health from all enemies.`,
};
