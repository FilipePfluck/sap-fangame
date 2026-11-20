import { AbilityRelation, AbilityTeam, EMPTY_ABILITY_RESPONSE, StaticPet, Trigger } from "@/lib/types";
import { pickN } from "@/lib/utils/random";
import { createAbilityMap } from "@/lib/pets/ability";

export const Seal: Readonly<StaticPet> = {
  name: "Seal",
  sprite: "/sap/Seal.webp",
  tier: 5,
  baseAttack: 3,
  baseHealth: 8,
  isToken: false,
  abilities: createAbilityMap({
    trigger: Trigger.ate_food,
    source: { relation: AbilityRelation.SELF, team: AbilityTeam.PLAYER },
    fn: (ctx) => {
      const fedPets = ctx.bought?.food?.fed;
      if (!fedPets) return EMPTY_ABILITY_RESPONSE;

      if (!fedPets.find((p) => p.getId() == ctx.source.getId()))
        return EMPTY_ABILITY_RESPONSE;

      if (!ctx.team) throw new Error("Team expected");
      const friends = ctx.team.getOther(ctx.source);
      const targets = pickN(friends, 3);
      const logTargets = targets.map((p) => p.clone());
      for (const friend of targets) friend.addAttack(ctx.level);

      return {
        target: logTargets,
        change: `gave +${ctx.level} attack`,
      };
    },
  }),
  description: (level: number) =>
    `Eats food: Give three random friends +${level} attack.`,
};