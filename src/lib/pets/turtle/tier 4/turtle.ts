import { AbilityRelation, AbilityTeam, StaticPet, Trigger } from "@/lib/types";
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
      if (ctx.team == undefined) throw new Error("Expected team to be defined");

      const targets = ctx.team.allBehind(ctx.source.getId())
        .filter(p => p.getPerk()?.name != MelonPerk.name)
        .slice(0, ctx.level);
      const logTargets = targets.map(p => p.clone());

      for (const target of targets) target.setPerk(MelonPerk);

      return {
        target: logTargets,
        change: `gave Melon`,
      };
    },
  }),
  description: (level: number) =>
    `Faint: Give Melon perk to the ${level === 1 ? "nearest friend" : `${numberToText[level]} nearest friends`} behind.`,
};