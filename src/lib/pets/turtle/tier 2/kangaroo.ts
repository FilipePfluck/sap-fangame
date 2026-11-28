import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Kangaroo: Readonly<StaticPet> = {
  name: "Kangaroo",
  sprite: "/sap/Kangaroo.webp",
  tier: 2,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.after_attack,
    relation: AbilityRelation.FRIENDLY_AHEAD,
    fn: (ctx) => {
      const logTarget = [ctx.self.pet.clone()];
      ctx.self.pet.addStats([ctx.level, ctx.level]);

      return {
        target: logTarget,
        change: `gained +${ctx.level}/${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Friend ahead attacks: Gain +${level} attack and +${level} health.`,
};