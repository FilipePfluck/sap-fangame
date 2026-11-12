import { StaticPet, Trigger } from "@/lib/types";
import { livingPets } from "@/lib/utils/combat";
import { createAbilityMap } from "@/lib/pets/ability";

export const Mammoth: Readonly<StaticPet> = {
  name: "Mammoth",
  sprite: "/sap/Mammoth.png",
  tier: 6,
  baseAttack: 4,
  baseHealth: 12,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    fn: (ctx) => {
      const targets = livingPets(ctx.team)
      for (const friend of targets) {
        if (friend === ctx.self) continue;
        friend.attack += 2 * ctx.level;
        friend.health += 2 * ctx.level;
      }

      return {
        target: targets,
        change: `gave +${ctx.level * 2}/${ctx.level * 2}`,
      }
    },
  }),
  description: (level: number) =>
    `Faint: Give all friends +${2 * level} attack and +${2 * level} health.`,
};