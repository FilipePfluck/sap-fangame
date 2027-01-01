import { AbilityRelation, StaticPet, Trigger } from "@/lib/types";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Badger: Readonly<StaticPet> = {
  name: "Badger",
  id: 21,
  sprite: "/sap/badger.png",
  tier: 3,
  baseAttack: 6,
  baseHealth: 3,
  isToken: false,
  tags: [],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      const allyBehind = ctx.team.behind(ctx.self.index)[0];
      const allyAhead = ctx.team.ahead(ctx.self.index)[0];

      if (!ctx.inShop && ctx.enemyTeam == undefined)
        throw new Error("Expected enemy team to be defined in battle");
      const frontEnemy = ctx.enemyTeam ? ctx.enemyTeam.front()[0] : undefined;

      const targets = [];
      if (allyBehind) targets.push(allyBehind);
      if (allyAhead) targets.push(allyAhead);
      else if (frontEnemy) targets.push(frontEnemy);

      return new ProcessChange(
        {
          damage: {
            value: Math.floor(ctx.self.pet.getAttack() * 0.5 * ctx.level),
          },
        },
        targets,
        ctx
      );
    },
  }),
  description: (level) =>
    `Faint: Deal ${level * 50}% attack damage to adjacent pets.`,
};
