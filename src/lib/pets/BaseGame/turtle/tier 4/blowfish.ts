import { AbilityRelation, StaticPet, Trigger, Tag } from "@/lib/types";
import { pickRandom } from "@/lib/utils/random";
import { createAbilityMap, ProcessChange } from "@/lib/pets/ability";

export const Blowfish: Readonly<StaticPet> = {
  name: "Blowfish",
  id: 32,
  sprite: "/sap/Blowfish.png",
  tier: 4,
  baseAttack: 3,
  baseHealth: 6,
  isToken: false,
  tags: [Tag.Hurt, Tag.Disruption],
  superTags: 0,
  abilities: createAbilityMap({
    trigger: Trigger.hurt,
    relation: AbilityRelation.SELF,
    fn: (ctx) => {
      if (ctx.enemyTeam == undefined) return [];
      const target = pickRandom(ctx.enemyTeam.getLiving());
      if (!target) return [];
      return new ProcessChange({
        damage: { value: 3 * ctx.level },
      }, [target], ctx);
    },
  }),
  description: (level: number) =>
    `Hurt: Deal ${3 * level} damage to one random enemy.`,
};