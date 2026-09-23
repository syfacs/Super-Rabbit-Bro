import { GAME_STATES } from "../config/constants.js";
import type { Game } from "../Game.js";
import { callToAsync, randomChance, updateLeaderboard } from "./utils.js";

export class GX_SDK_HOOKER {
  private static isNewGame = true;
  private static username: string;
  private static gameInstance: Game;

  public static gameCreateEvent(game: Game) {
    while (true) {
      var input = prompt("Please enter your username");
      if (input === null || input.trim() === null) continue;
      this.username = input;
      this.gameInstance = game;
      this.gameInstance.run();
      break;
    }
  }

  public static gameStartEvent() {
    if (this.isNewGame == true) {
      this.isNewGame = false;
      return;
    }

    if ((this.gameInstance.state as string) === GAME_STATES.DYING || (this.gameInstance.state as string) === GAME_STATES.GAMEOVER) return;
    callToAsync(() => {
      updateLeaderboard(
        this.username,
        this.gameInstance.score,
        this.gameInstance.coinsCollected,
        this.gameInstance.currentLevel,
        this.gameInstance.playerStats.health,
        this.gameInstance.getElapsedTime(),
      );
    });
  }

  public static gameLoadLevelEvent() {
    this.gameStartEvent();
  }

  public static invokeEasterEgg() {
    if (randomChance(1,1000) == 1) {
      this.gameInstance.ui.title!.innerHTML = "I am depressed"
    }
  }
}
