import {
  AbilityRelation, AbilityTeam,
  DamageType,
  EMPTY_ABILITY_RESPONSE,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";

export const Rhino: Readonly<StaticPet> = {
  name: "Rhino",
  sprite: "/sap/rhino.webp",
  tier: 5,
  baseAttack: 6,
  baseHealth: 7,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.knock_out,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team");
      const target = ctx.enemyTeam.front()[0];
      if (!target) return EMPTY_ABILITY_RESPONSE;

      const logTarget = target.clone();
      const isTier1 = ctx.enemyTeam.getPetRegistry()[target.getType()]?.tier === 1;
      target.takeDamage((isTier1 ? 8 : 4) * ctx.level, DamageType.ABILITY);

      return {
        target: [logTarget],
        change: `dealt ${isTier1 ? ctx.level * 8 : ctx.level * 4} damage`,
      };
    },
  }),
  description: (level: number) =>
    `Knock out: Deal ${4 * level} damage to the first enemy. Double against Tier 1 Pets.`,
};
