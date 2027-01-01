import { AbilityRelation, StaticPet, Tag, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Penguin: Readonly<StaticPet> = {
  name: "Penguin",
  id: 36,
  sprite: "/sap/Penguin.png",
  tier: 4,
  baseAttack: 2,
  baseHealth: 3,
  isToken: false,
  tags: [Tag.Buff],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_turn,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const targets = ctx.team
        .getOther(ctx.self.pet)
        .filter((p) => p.getLevel() > 1);

      return new ProcessChange({
        stats: { value: [ctx.level, ctx.level] },
      }, pickN(targets, 2), ctx);
    },
  }),
  description: (level: number) =>
    `Start of turn: Give two level 2 or higher friends +${level} attack and +${level} health.`,
};