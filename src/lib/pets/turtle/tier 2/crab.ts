import { StaticPet, Trigger } from "@/lib/types";
import { livingPets } from "@/lib/utils/combat";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/game/pet";

export const Crab: Readonly<StaticPet> = {
  name: "Crab",
  sprite: "/sap/crab.webp",
  tier: 2,
  baseAttack: 4,
  baseHealth: 1,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    fn: (ctx) => {
      const healthiest = livingPets(ctx.team)
        .filter((friend) => friend !== ctx.self)
        .reduce((p, healthiest) =>
          p.health > healthiest.health ? p : healthiest
        );
      const healthGain = Math.floor(healthiest.health * 0.25 * ctx.level);
      ctx.self.health += healthGain;

      return {
        target: [ctx.self],
        change: `gained ${healthGain} from ${new PetInstance(healthiest).toString()}`,
      };
    },
  }),
  description:
    (level: number) => `Start of battle: Gain health equal to ${level * 25}% of the most healthy friend.`,
};
