import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import {
  AbilityResponse,
  createAbilityMap,
  ProcessChange,
} from "@/lib/pets/ability";

export const Dolphin: Readonly<StaticPet> = {
  name: "Dolphin",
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

      const responses: AbilityResponse[] = [];
      for (let i = 0; i < ctx.level; i++) {
        const alive = ctx.enemyTeam.getLiving();
        if (alive.length === 0) break;
        const target = alive.reduce((lowest, p) =>
          p.getHealth() < lowest.getHealth() ? p : lowest
        );
        responses.push(
          new ProcessChange(ctx, [target], { damage: { value: 4 } }).response
        );
      }

      return { ...responses[0], targets: responses.map((v) => v.targets[0]) };
    },
  }),
  description: (level: number) =>
    level > 1
      ? `Start of battle: Deal 4 damage to the lowest health enemy. Triggers ${level} times.`
      : "Start of battle: Deal 4 damage to the lowest health enemy.",
};
