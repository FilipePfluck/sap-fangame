import { StaticPet, Trigger } from "@/lib/types";
import { livingPets } from "@/lib/utils/combat";
import { createAbilityMap } from "@/lib/pets/ability";
import { PetInstance } from "@/lib/game/pet";

export const Armadillo: Readonly<StaticPet> = {
  name: "Armadillo",
  sprite: "/sap/Armadillo.webp",
  tier: 5,
  baseAttack: 4,
  baseHealth: 8,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    fn: (ctx) => {
      const targets = livingPets([...ctx.team, ...ctx.enemyTeam]);
      for (const target of targets) target.health += 8 * ctx.level;

      return {
        target: targets,
        change: `gave ${ctx.level * 8} health`,
      };
    },
  }),
  description: (level: number) =>
    `Start of battle: Give ALL pets +${8 * level} health.`
};