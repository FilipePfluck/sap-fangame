import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Peacock: Readonly<StaticPet> = {
  name: "Peacock",
  sprite: "/sap/Peacock.webp",
  tier: 2,
  baseAttack: 2,
  baseHealth: 5,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const target = ctx.source.clone();
      ctx.source.addAttack(3 * ctx.level);

      return {
        target: [target],
        change: `gained +${ctx.level * 3} attack`,
      };
    },
  }),
  description: (level: number) => `Hurt: Gain +${3 * level} attack.`,
};