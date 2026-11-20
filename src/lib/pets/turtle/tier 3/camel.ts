import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Camel: Readonly<StaticPet> = {
  name: "Camel",
  sprite: "/sap/Camel.webp",
  tier: 3,
  baseAttack: 3,
  baseHealth: 3,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.team == undefined) throw new Error("Expected team to be defined");
      const friend = ctx.team.behind(ctx.source.getId());
      if (!friend) return EMPTY_ABILITY_RESPONSE;
      const target = friend.clone();
      friend.addStats([ctx.level, 2 * ctx.level]);

      return {
        target: [target],
        change: `gave +${ctx.level}/${ctx.level * 2}`,
      };
    },
  }),
  description: (level: number) =>
    `Hurt: Give the nearest friend behind +${level} attack and +${2 * level} health.`,
};