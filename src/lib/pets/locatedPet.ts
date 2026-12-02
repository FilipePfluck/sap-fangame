import { PetInstance } from "@/lib/pets/pet";
import { AbilityRelation, Team, Trigger } from "@/lib/types";
import { Board } from "@/lib/game/board";
import { AbilityPerk } from "@/lib/perks/perk";


export class LocatedPet {
  pet: PetInstance;
  team: Team;
  index: number;

  private readonly AHEAD = 1;
  private readonly BEHIND = -1;

  // Finds the relevant pet, checking both FaintQueue and the Board
  static fromId(board: Board, id: number): LocatedPet {
    const fromFaintQueue = board
      .getFaintQueue()
      .find((loc) => loc.pet.getId() == id);
    if (fromFaintQueue) return fromFaintQueue;

    const index = board.getIndexOf(id);
    if (index != undefined) return LocatedPet.fromIndex(board, index);
    throw new Error("Could not find ID on board or in faint queue");
  }

  // Finds the relevant pet, checking the exact board index
  static fromIndex(board: Board, index: number) {
    const pet = board.get(index);
    if (pet == null) throw new Error("Could not find pet.");
    return new LocatedPet(pet, board.getTeam(), index);
  }

  constructor(pet: PetInstance, team: Team, index: number) {
    this.pet = pet;
    this.team = team;
    this.index = index;
  }

  isActivatedBy(trigger: Trigger, pet: LocatedPet) {
    const ability = this.pet.getAbilities().get(trigger);
    if (ability == undefined) return false;
    return this.isActivatedByRelation(ability.relation, pet);
  }

  isActivatedByRelation(relation: AbilityRelation, pet: LocatedPet) {
    switch (relation) {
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

  private isFriendlyAhead = (to: LocatedPet) =>
    this.isFriendly(to) && this.index - to.index == this.AHEAD;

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
