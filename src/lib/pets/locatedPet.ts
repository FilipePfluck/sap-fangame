import { PetInstance } from "@/lib/pets/pet";
import { AbilityRelation, Team, Trigger } from "@/lib/types";


export class LocatedPet {
  pet: PetInstance;
  team: Team;
  index: number;

  private readonly AHEAD = 1;
  private readonly BEHIND = -1;

  constructor(pet: PetInstance, team: Team, index: number) {
    this.pet = pet;
    this.team = team;
    this.index = index;
  }

  isActivatedBy(trigger: Trigger, pet: LocatedPet) {
    const ability = this.pet.getAbilities().get(trigger);
    if (ability == undefined) return false;

    switch (ability.relation) {
      case AbilityRelation.SELF:
        return this.isSelf(pet);

      case AbilityRelation.ENEMY:
        return this.isEnemy(pet);

      case AbilityRelation.FRIENDLY:
        return this.isFriendly(pet);

      case AbilityRelation.FRIEND:
        return this.isFriend(pet);

      case AbilityRelation.FRIENDLY_AHEAD:
        return this.isFriendlyAhead(pet);

      case AbilityRelation.ANY_FRIENDLY_AHEAD:
        return this.isAnyFriendlyAhead(pet);

      case AbilityRelation.ANY_AHEAD:
        return this.isAnyAhead(pet);

      case AbilityRelation.BEHIND:
        return this.isBehind(pet);

      case AbilityRelation.ANY_BEHIND:
        return this.isAnyBehind(pet);

      case AbilityRelation.FRIENDLY_ADJACENT:
        return this.isFriendlyAdjacent(pet);

      case AbilityRelation.OPPOSITE:
        return this.isOpposite(pet);

      case AbilityRelation.ANY:
        return true;
    }
  }

  private isSelf = (to: LocatedPet) => this.pet.getId() == to.pet.getId();

  private isFriendly = (to: LocatedPet) => this.team == to.team;

  private isFriend = (to: LocatedPet) =>
    this.isFriendly(to) && this.pet.getId() != to.pet.getId();

  private isFriendlyAhead = (to: LocatedPet) => {
    // Trigger after_attack is called, but this isn't called
    // Kangaroo should be calling this check once another pet fires `friend_ahead`
    const output = this.isFriendly(to) && this.index - to.index == this.AHEAD;
    console.log(`Checking if ${to.pet.toString()} is ahead of ${this.pet.toString()}: ${output}`)
    console.log(`${to.pet.toString()} - Index: ${to.index}, Team: ${Team[to.team]}`)
    return this.isFriendly(to) && this.index - to.index == this.AHEAD;
  }

  private isBehind = (to: LocatedPet) =>
    this.isFriendly(to) && this.index - to.index == this.BEHIND;

  private isFriendlyAdjacent = (pet: LocatedPet) =>
    this.team == pet.team && Math.abs(this.index - pet.index) == 1;

  private isEnemy = (to: LocatedPet) => !this.isFriendly(to);

  private isAnyAhead = (to: LocatedPet) =>
    this.isEnemy(to) || this.index > to.index;

  private isAnyFriendlyAhead = (to: LocatedPet) =>
    this.isAnyAhead(to) && this.isFriendly(to);

  private isAnyBehind = (to: LocatedPet) =>
    this.isFriendly(to) && this.index < to.index;

  private isOpposite = (to: LocatedPet) =>
    this.isEnemy(to) && this.index == to.index;
}
