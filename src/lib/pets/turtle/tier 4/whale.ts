import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { BattleActions } from "@/lib/game/ability-actions";
import { getMinimumXpFor } from "@/lib/game/board";
import { PetInstance } from "@/lib/game/pet";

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
      source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
      fn: (ctx) => {
        const selfIndex = ctx.team.indexOf(ctx.source);
        const friend = ctx.team
          .slice(0, selfIndex)
          .findLast((pet) => pet && pet.health > 0);
        if (!friend) return EMPTY_ABILITY_RESPONSE;

        ctx.team.splice(ctx.team.indexOf(friend), 1);
        // Stored at the level Whale has now: that is the level the friend
        // comes back at, even if Whale levels up before it faints.
        ctx.source.swallowedPets = [
          ...(ctx.source.swallowedPets ?? []),
          {
            type: friend.type,
            attack: friend.attack,
            health: friend.health,
            perk: null,
            xp: getMinimumXpFor(ctx.level),
            level: ctx.level,
          },
        ];

        return {
          target: ctx.source.swallowedPets,
          change: `swallowed ${ctx.source.swallowedPets.map((p) => new PetInstance(p).toString()).join(", ")}`,
        };
      },
    },
    {
      trigger: Trigger.faint,
      source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
      fn: (ctx) => {
        const [released, ...remaining] = ctx.source.swallowedPets ?? [];
        if (!released) return EMPTY_ABILITY_RESPONSE;

        ctx.source.swallowedPets = remaining;
        new BattleActions(ctx).summon(released, ctx.sourceIndex);

        return {
          target: [],
          change: `released ${new PetInstance(released).toString()}`,
        };
      },
    }
  ),
  description: (level: number) =>
    `Start of battle: Swallow the nearest friend ahead and release it as level ${level} on faint.`,
};
