import { AbilityRelation, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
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
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      console.log(`Called Camel with team: ${ctx.team.toString()}`);
      console.log(`Camel is at index ${ctx.self.index}`);
      const friend = ctx.team.behind(ctx.self.index);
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