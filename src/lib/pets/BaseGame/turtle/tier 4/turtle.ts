import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { MelonPerk } from "@/lib/perks/tier 6/melon";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Turtle: Readonly<StaticPet> = {
  name: "Turtle",
  id: 39,
  sprite: "/sap/Turtle.png",
  tier: 4,
  baseAttack: 2,
  baseHealth: 5,
  isToken: false,
  tags: [Tag.Perk],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const targets = ctx.team.allBehind(ctx.source.index)
        .filter(p => p.getPerk()?.name != MelonPerk.name)
        .slice(0, ctx.level);

      return new ProcessChange(
        {
          perk: { type: MelonPerk },
        },
        targets,
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Faint: Give Melon perk to the ${level === 1 ? "nearest friend" : `${numberToText[level]} nearest friends`} behind.`,
};