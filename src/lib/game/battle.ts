import {
  ApiBoard,
  BattleStep,
  PetData,
  StaticPet,
  Team,
  Trigger,
} from "@/lib/types";
import { PET_REGISTRY } from "@/lib/pets";
import { MAX_ROUNDS } from "@/lib/rules";
import { Board } from "@/lib/board/board";
import { LOG_LEVEL, logFor } from "@/lib/utils/log";
import { LocatedPet } from "@/lib/pets/locatedPet";
import { EventHandler } from "@/lib/game/eventHandler";

export type BattleResult = "WIN" | "DRAW" | "LOSS";

export type BattleSimulationResult = {
  result?: BattleResult;
  steps: BattleStep[];
};

export function simulateBattle(
  playerTeam: (PetData | null)[],
  opponentTeam: (PetData | null)[],
  petRegistry?: Record<string, StaticPet>
): BattleSimulationResult {
  return Battle.fromApiBoard(playerTeam, opponentTeam, petRegistry).result;
}

export class Battle {
  private readonly playerTeam: Board;
  private readonly opponentTeam: Board;
  private readonly petRegistry: Record<string, StaticPet> = PET_REGISTRY;

  result: BattleSimulationResult = { result: undefined, steps: [] };
  totalRounds: number = 0;

  static fromApiBoard(
    playerTeam: ApiBoard,
    opponentTeam: ApiBoard,
    petRegistry?: Record<string, StaticPet>
  ): Battle {
    return new Battle(
      new Board(playerTeam, Team.PLAYER),
      new Board(opponentTeam, Team.ENEMY),
      petRegistry
    );
  }

  constructor(
    playerTeam: Board,
    opponentTeam: Board,
    petRegistry?: Record<string, StaticPet>
  ) {
    this.petRegistry = petRegistry ?? this.petRegistry;
    this.playerTeam = playerTeam;
    this.opponentTeam = opponentTeam;

    this.simulate();
  }

  private simulate() {
    const eventHandler = EventHandler.forBattle(
      this.playerTeam,
      this.opponentTeam
    );

    logFor(LOG_LEVEL.STANDARD, this.logBoard("> Before Battle"));
    this.recordBattleStep("Battle start");

    eventHandler.activateAllFor(Trigger.start_of_battle);
    this.updateResult();

    while (this.result.result == undefined) {
      this.totalRounds++;
      logFor(LOG_LEVEL.STANDARD, this.logBoard(`> Round ${this.totalRounds}`));

      this.playerTeam.march();
      this.opponentTeam.march();

      const playerFront = LocatedPet.fromIndex(this.playerTeam, 0);
      const enemyFront = LocatedPet.fromIndex(this.opponentTeam, 0);

      eventHandler.activateFor(Trigger.before_attack, [
        playerFront,
        enemyFront,
      ]);
      eventHandler.fireAllStoredTriggers();

      const description = `${playerFront.pet.toString()} attacks ${enemyFront.pet.toString()}.`;
      logFor(LOG_LEVEL.STANDARD, "\t" + description);
      playerFront.pet.attack(enemyFront.pet);
      enemyFront.pet.attack(playerFront.pet);

      eventHandler.activateFor(Trigger.after_attack, [playerFront, enemyFront]);
      eventHandler.fireAllStoredTriggers();

      this.recordBattleStep(description);
      this.updateResult();
    }
  }

  private recordBattleStep(desc: string) {
    this.result.steps.push({
      attackerTeam: this.playerTeam.getLiving().map((p) => p.getData()),
      defenderTeam: this.opponentTeam.getLiving().map((p) => p.getData()),
      description: desc,
    });
  }

  private updateResult(): void {
    const attackerTeam = this.playerTeam.getLiving();
    const defenderTeam = this.opponentTeam.getLiving();

    if (this.totalRounds == MAX_ROUNDS) this.result.result = "DRAW";
    if (attackerTeam.length == 0) this.result.result = "LOSS";
    if (defenderTeam.length == 0) this.result.result = "WIN";
    if (attackerTeam.length == 0 && defenderTeam.length == 0)
      this.result.result = "DRAW";
  }

  private logBoard(msg?: string) {
    const log = [];
    if (msg) log.push(msg);
    log.push("-- PLAYER BOARD:\t" + this.playerTeam.toString());
    log.push("-- OPPONENT BOARD:\t" + this.opponentTeam.toString());
    return log.join("\n");
  }
}
