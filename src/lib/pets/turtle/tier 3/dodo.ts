import { StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Dodo: Readonly<StaticPet> = {
  name: "Dodo",
  sprite: "/sap/dodo.webp",
  tier: 3,
  baseAttack: 4,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    fn: (ctx) => {
      const friend = ctx.team
        .slice(0, ctx.selfIndex)
        .filter((candidate) => candidate && candidate.health > 0)
        .pop();
      if (!friend) return;
      const change = Math.floor(ctx.self.attack * 0.5 * ctx.level);
      friend.attack += change;

      return {
        target: [friend],
        change: `gave +${change} attack`,
      };
    },
  }),
  description: (level: number) =>
    `Start of battle: Give ${level * 50}% of attack to nearest friend ahead.`,
};
