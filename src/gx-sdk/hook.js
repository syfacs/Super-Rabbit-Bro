import { loadAssets } from "../../src/config/assets.js";
import { GAME_STATES } from "../../src/config/constants.js";
import { Input } from "../core/Input.js";
import { Game } from "../Game.js";
import { callToAsync, randomChance, updateLeaderboard } from "./utils.js";
export class GX_SDK_HOOKER {
  static isNewGame = true;
  static username;
  static gameInstance;
  static susMode = false;
  static gameCreateEvent(canvas) {
    document.getElementById("game-container").style.display = "none";
    const div = document.createElement("div");
    div.innerHTML = `<form id="form" style="color: white;"><label>Please a username: </label><input type="username" id="username" style="color: black;"></input><br><button type="submit" style="background-color: gray">Submit</button></form>`;
    document.body.prepend(div);
    document.getElementById("form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      this.username = document.getElementById("username").value;
      document.body.removeChild(div);
      document.getElementById("game-container").style.display = "";
      this.gameInstance = new Game(canvas);
      this.invokeEasterEgg();
      this.gameInstance.run();
    });
  }
  static gameStartEvent(prevLevel) {
    if (this.isNewGame === true) {
      this.isNewGame = false;
      return;
    }
    const score = this.gameInstance.score;
    const coins = this.gameInstance.coinsCollected;
    const level = prevLevel ?? this.gameInstance.currentLevel;
    const health = this.gameInstance.player.healt;
    const time = this.gameInstance.getElapsedTime();
    callToAsync(() => {
      updateLeaderboard(this.username, score, coins, level, health, time);
    });
  }
  static gameLoadLevelEvent() {
    if (this.gameInstance.initialLevel === this.gameInstance.currentLevel)
      return;
    if (
      this.gameInstance.state === GAME_STATES.GAMEOVER ||
      this.gameInstance.state === GAME_STATES.DYING
    )
      return;
    // New time each level
    this.gameInstance.timerStartedAt = performance.now();
    callToAsync(() => {
      updateLeaderboard(
        this.username,
        this.gameInstance.score,
        this.gameInstance.coinsCollected,
        this.gameInstance.currentLevel,
        this.gameInstance.player.health,
        this.gameInstance.getElapsedTime(),
      );
    });
  }
  static gameDeathEvent(title, body, buttonContent) {
    if (this.susMode)
      body = `The sussiness overwhelmed you...\nTime: ${this.gameInstance.getFormattedTime()}`;
    this.gameInstance.ui.showOverlay(title, body, buttonContent);
  }
  static invokeEasterEgg() {
    if (randomChance(1, 15) == 1) {
      this.susMode = true;
      this.gameInstance.ui.title.innerHTML = "Among us ඞ";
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
