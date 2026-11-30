import {
  AbilityRelation,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Team,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Whale: Readonly<StaticPet> = {
  name: "Whale",
  sprite: "/sap/Whale.webp",
  tier: 4,
  baseAttack: 3,
  baseHealth: 7,
  isToken: false,
  abilities: createAbilityMap(
    {
      trigger: Trigger.start_of_battle,
      relation: AbilityRelation.SELF,
      fn: (ctx) => {
        const target = ctx.team.ahead(ctx.self.index);
        if (!target) return EMPTY_ABILITY_RESPONSE;

        const swallowed = target.clone();
        swallowed.setLevel(ctx.level);
        swallowed.setPerk(null);
        ctx.self.pet.storePet(swallowed);
        target.setEvent(Trigger.faint, 1);

        return {
          target: [target],
          change: `swallowed`,
        };
      },
    },
    {
      trigger: Trigger.faint,
      relation: AbilityRelation.SELF,
      fn: (ctx) => {
        const released = ctx.self.pet.getStoredPets()
        if (released.length == 0) return EMPTY_ABILITY_RESPONSE;
        const target = released.map((p) => p.clone());

        for (const releasee of released) {
          ctx.team.pushSummonQueue({
            index: ctx.self.index,
            source: ctx.self.pet,
            summoned: releasee,
          });
        }
        return {
          target,
          change: `queued ${released.map((p) => p.toString()).join(",")} summons for ${Team[ctx.team.getTeam()]}`,
        };
      },
    }
  ),
  description: (level: number) =>
    `Start of battle: Swallow the nearest friend ahead and release it as level ${level} on faint.`,
};
