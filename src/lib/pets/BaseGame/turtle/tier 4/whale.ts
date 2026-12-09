import {
  AbilityRelation,
  StaticPet,
  Tag,
  Team,
  Trigger,
} from "@/lib/types";
import {
  createAbilityMap,
  GET_EMPTY_ABILITY_RESPONSE,
  ProcessChange,
} from "@/lib/pets/ability";

export const Whale: Readonly<StaticPet> = {
  name: "Whale",
  sprite: "/sap/Whale.png",
  tier: 4,
  baseAttack: 3,
  baseHealth: 7,
  isToken: false,
  tags: [Tag.Summon],
  superTags: 0,
  abilities: createAbilityMap(
    {
      trigger: Trigger.start_of_battle,
      relation: AbilityRelation.SELF,
      fn: (ctx) => {
        const target = ctx.team.ahead(ctx.self.index);
        if (target.length == 0) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

        const swallowed = target[0].clone();
        swallowed.setLevel(ctx.level);
        swallowed.setPerk(null);
        ctx.self.pet.storePet(swallowed);
        target[0].setEvent(Trigger.faint, 1);

        // TODO - Ability feels a bit specific - should likely still include in ProcessChange
        return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
      },
    },
    {
      trigger: Trigger.faint,
      relation: AbilityRelation.SELF,
      fn: (ctx) => {
        const released = ctx.self.pet.getStoredPets().pop();
        if (!released) return GET_EMPTY_ABILITY_RESPONSE(ctx.self);

        return new ProcessChange(ctx, [], {
          queuedSummon: {
            reference: {
              index: ctx.self.index,
              source: ctx.self.pet,
              summoned: released,
            },
            team: Team.PLAYER,
          },
        }).response;
      },
    }
  ),
  description: (level: number) =>
    `Start of battle: Swallow the nearest friend ahead and release it as level ${level} on faint.`,
};
