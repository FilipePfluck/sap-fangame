import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Elephant: Readonly<StaticPet> = {
  name: "Elephant",
  id: 26,
  sprite: "/sap/Elephant.png",
  tier: 3,
  baseAttack: 3,
  baseHealth: 7,
  isToken: false,
  tags: [Tag.Hurt],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.after_attack,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const changes: ProcessChange[] = [];
      for (let i = 0; i < ctx.level; i++) {
        const target = ctx.team.behind(ctx.self.index);
        if (target.length > 0)
          changes.push(
            new ProcessChange(ctx, target, { damage: { value: 1 } })
          );
      }

      return changes;
    },
  }),
  description: (level: number) =>
    level > 1
      ? `After attack: Deal 1 damage to the nearest friend behind. Triggers ${level} times.`
      : "After attack: Deal 1 damage to the nearest friend behind.",
};