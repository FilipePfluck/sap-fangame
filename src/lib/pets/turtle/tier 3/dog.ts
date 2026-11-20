import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Dog: Readonly<StaticPet> = {
  name: "Dog",
  sprite: "/sap/Dog.png",
  tier: 3,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.friend_summoned,
    source: { relation: AbilityRelation.FRIEND, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      ctx.source.addTempStats([2 * ctx.level, ctx.level]);

      return {
        target: [ctx.source],
        change: `gained +${ctx.level * 2}/${ctx.level} temporary stats`,
      };
    },
  }),
  description: (level: number) =>
    `Friend summoned: Gain +${2 * level} attack and +${level} health until next turn.`,
};