import { AbilityRelation, AbilityTeam, PetData, StaticPet, Trigger } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/melon";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";

export const Turtle: Readonly<StaticPet> = {
  name: "Turtle",
  sprite: "/sap/Turtle.webp",
  tier: 4,
  baseAttack: 2,
  baseHealth: 5,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const friends: PetData[] = ctx.team
        .slice(ctx.sourceIndex + 1)
        .filter((pet) => pet !== null)
        .filter((pet) => pet.health > 0)
        .slice(0, ctx.level);
      for (const friend of friends) friend.perk = { ...MelonPerk };

      return {
        target: friends,
        change: `gave Melon`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Give Melon perk to the ${level === 1 ? "nearest friend" : `${numberToText[level]} nearest friends`} behind.`,
};