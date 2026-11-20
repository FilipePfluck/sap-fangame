import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import {
  createAbilityMap,

} from "@/lib/pets/ability";
import { tryIncrementTriggerCount } from "@/lib/game/pet";

const TRIGGER_LIMIT = 4;

export const Dragon: Readonly<StaticPet> = {
  name: "Dragon",
  sprite: "/sap/Dragon.png",
  tier: 6,
  baseAttack: 3,
  baseHealth: 8,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.pet_buy,
    source: { relation: AbilityRelation.FRIEND, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.boughtPet?.tier !== 1) return EMPTY_ABILITY_RESPONSE;
      if (
        !tryIncrementTriggerCount(
          ctx.source,
          Trigger.friend_bought,
          TRIGGER_LIMIT
        )
      )
        return EMPTY_ABILITY_RESPONSE;

      const targets = ctx.board.slice(ctx.sourceIndex).filter((p) => p !== null);
      for (const target of targets) {
        target.attack += ctx.level;
        target.health += ctx.level;
      }

      return {
        target: targets,
        change: `gave +${ctx.level}/${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Tier 1 friend bought: Give friends +${level} attack and +${level} health. Works 4 times per turn.`,
};
