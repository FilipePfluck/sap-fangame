import { AbilityContext, AbilityRelation, type StaticPet, Tag, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";
import { Corncob } from "@/lib/foods";

export const FarmerMouse: Readonly<StaticPet> = {
  name: "Farmer Mouse",
  id: 73,
  sprite: "/sap/Farmer_Mouse.png",
  tier: 1,
  baseAttack: 2,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Food],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx: AbilityContext) => {
      return new ProcessChange(
        Corncob.effect!,
        ctx.team.allBehind(ctx.self.index).slice(0, ctx.level),
        ctx
      );
    },
  }),
  description: (level: number) =>
    `Faint: Feed a Corncob to the nearest ${level} ${level == 1 ? "pet" : "pets"} behind`,
};
