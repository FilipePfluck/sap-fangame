import { EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import { livingPets } from "@/lib/utils/combat";
import { createAbilityMap } from "@/lib/pets/ability";

export const Ant: Readonly<StaticPet> = {
  name: "Ant",
  sprite: "/sap/ant.webp",
  tier: 1,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    fn: (ctx) => {
      const friends = livingPets(ctx.team).filter((friend) => friend !== ctx.self);
      if (friends.length === 0) return EMPTY_ABILITY_RESPONSE;
      const target = pickRandom(friends);
      target.attack += ctx.level;
      target.health += ctx.level;

      return {
        target: [target],
        change: `gave +${ctx.level}/+${ctx.level}`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Give one random friend +${level} attack and +${level} health.`,
};
