import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Dog: Readonly<StaticPet> = {
  name: "Dog",
  sprite: "/sap/Dog.png",
  tier: 3,
  baseAttack: 3,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.summoned,
    relation: AbilityRelation.FRIEND,
    fn: (ctx) => {
      if (ctx.self == undefined) throw new Error("Expected self to be defined");
      ctx.self.addTempStats([2 * ctx.level, ctx.level]);

      return {
        target: [ctx.self],
        change: `gained +${ctx.level * 2}/${ctx.level} temporary stats`,
      };
    },
  }),
  description: (level: number) =>
    `Friend summoned: Gain +${2 * level} attack and +${level} health until next turn.`,
};