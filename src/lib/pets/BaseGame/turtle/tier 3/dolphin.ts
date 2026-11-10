import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Dolphin: Readonly<StaticPet> = {
  name: "Dolphin",
  id: 25,
  sprite: "/sap/dolphin.png",
  tier: 3,
  baseAttack: 4,
  baseHealth: 3,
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
        const alive = ctx.enemyTeam.getLiving();
        if (alive.length === 0) break;
        const target = alive.reduce((lowest, p) =>
          p.getHealth() < lowest.getHealth() ? p : lowest
        );
        changes.push(
          new ProcessChange(ctx, [target], { damage: { value: 4 } })
        );
      }

      return changes;
    },
  }),
  description: (level: number) =>
    level > 1
      ? `Start of battle: Deal 4 damage to the lowest health enemy. Triggers ${level} times.`
      : "Start of battle: Deal 4 damage to the lowest health enemy.",
};
