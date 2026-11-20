import {
  AbilityRelation,
  AbilityResponse,
  AbilityTeam,
  StaticPet,
  Trigger,
} from "@/lib/types";
import { createAbilityMap } from "@/lib/pets/ability";
import { BattleActions } from "@/lib/game/ability-actions";

export const Sheep: Readonly<StaticPet> = {
  name: "Sheep",
  sprite: "/sap/Sheep.webp",
  tier: 3,
  baseAttack: 2,
  baseHealth: 2,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.faint,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const actions = new BattleActions(ctx);
      for (let i = 0; i < 2; i++) {
        actions.summon(
          {
            type: "Ram",
            attack: 2 * ctx.level,
            health: 2 * ctx.level,
            perk: null,
            xp: 0,
            level: 1,
          },
          ctx.selfIndex
        );
      }

      return {
        target: [],
        change: `summoned two ${ctx.level * 2}/${ctx.level * 2} Rams`,
      } as AbilityResponse;
    },
  }),
  description: (level: number) =>
    `Faint: Summon two ${2 * level}/${2 * level} Rams.`,
};