import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Crocodile: Readonly<StaticPet> = {
  name: "Crocodile",
  id: 43,
  sprite: "/sap/crocodile.png",
  tier: 5,
  baseAttack: 8,
  baseHealth: 4,
  isToken: false,
  tags: [Tag.Disruption],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team to be defined");

      const changes: ProcessChange[] = [];
      for (let i = 0; i < ctx.level; i++) {
        const target = ctx.enemyTeam.back()[0];
        if (!target) break;
        changes.push(
          new ProcessChange({ damage: { value: 8 } }, [target], ctx)
        );
      }

      return changes;
    },
  }),
  description: (level: number) =>
    level > 1
      ? `Start of battle: Deal 8 damage to the last enemy. Triggers ${level} times.`
      : "Start of battle: Deal 8 damage to the last enemy.",
};
