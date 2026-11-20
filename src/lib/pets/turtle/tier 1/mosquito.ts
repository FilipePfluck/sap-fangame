import {
  AbilityRelation,
  AbilityTeam,
  DamageType,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { numberToText } from "@/lib/utils/flavor-text";
import { createAbilityMap } from "@/lib/pets/ability";

export const Mosquito: Readonly<StaticPet> = {
  name: "Mosquito",
  sprite: "/sap/mosquito.webp",
  tier: 1,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.start_of_battle,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) throw new Error("Expected enemy team");
      const targets = pickN(ctx.enemyTeam.getLiving(), ctx.level);
      const targetLog = targets.map((p) => p.clone());
      for (const target of targets) target.takeDamage(1, DamageType.ABILITY);

      return {
        target: targetLog,
        change: "dealt 1 damage",
      };
    },
  }),
  description: (level: number) =>
    `Start of battle: Deal 1 damage to ${numberToText[level]} random enemies.`,
};
