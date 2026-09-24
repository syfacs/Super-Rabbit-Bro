import { loadAssets } from "../config/assets.js";
import { GAME_STATES } from "../config/constants.js";
import type { Game } from "../Game.js";
import { callToAsync, randomChance, updateLeaderboard } from "./utils.js";

export class GX_SDK_HOOKER {
  private static isNewGame = true;
  private static username: string;
  private static gameInstance: Game;
  private static susMode = false;

  public static gameCreateEvent(game: Game) {
    while (true) {
      var input = prompt("Please enter your username");
      if (input === null || input.trim() === "") continue;
      this.username = input;
      this.gameInstance = game;
      this.invokeEasterEgg();
      this.gameInstance.run();
      break;
    }
  }

  public static gameStartEvent() {
    if (this.isNewGame === true) {
      this.isNewGame = false;
      return;
    }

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
    if (this.gameInstance.initialLevel === this.gameInstance.currentLevel) return;
    if ((this.gameInstance.state as string) === GAME_STATES.GAMEOVER || (this.gameInstance.state as string) === GAME_STATES.DYING) return;
    // New time each level
    this.gameInstance.timerStartedAt = performance.now();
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

  public static gameDeathEvent(
    title: string,
    body: string,
    buttonContent: string,
  ) {
    if (this.susMode)
      body = `The sussiness overwhelmed you...\nTime: ${this.gameInstance.getFormattedTime()}`;
    this.gameInstance.ui.showOverlay(title, body, buttonContent);
  }

  public static invokeEasterEgg() {
    if (randomChance(1, 15) == 1) {
      this.susMode = true;
      this.gameInstance.ui.title!.innerHTML = "Among us ඞ";
      this.gameInstance.audio.playQuickSound("audio/sus.mp3");

      var ASSET_URLS = {
        player: "images/amongus.webp",
        playerJump: "images/amongus_jump.webp",
        walker: "images/mooncake-transparent-background-png.webp",
        flyer:
          "images/pngtree-beautiful-red-chinese-lantern-png-image_8930997.png",
        boss: "images/pngtree-mid-autumn-festival-delicious-moon-cakes-png-image_8965782.png",
        powerUpHealth: "images/mc.webp",
        powerUpSpeed: "images/mooncake-transparent-background-png.webp",
        powerUpJump: "images/mooncake-transparent-background-png.webp",
        powerUpShield: "images/mc.webp",
      };
      // @ts-ignore
      this.gameInstance.assets = loadAssets(ASSET_URLS);
      this.gameInstance.player.updateAnimation();
    }
  }
}
