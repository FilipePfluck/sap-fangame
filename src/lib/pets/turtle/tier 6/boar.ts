import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Boar: Readonly<StaticPet> = {
  name: "Boar",
  sprite: "/sap/boar.webp",
  tier: 6,
  baseAttack: 10,
  baseHealth: 6,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.before_attack,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      ctx.source.addStats([4 * ctx.level, 2 * ctx.level]);

      return {
        target: [ctx.source],
        change: `gained +${ctx.level * 4}/${ctx.level * 2}`,
      };
    },
  }),
  description: (level: number) =>
    `Before attack: Gain +${4 * level} attack and +${2 * level} health.`,
};
