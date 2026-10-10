import { loadAssets } from "../../src/config/assets.js";
import { GAME_STATES } from "../../src/config/constants.js";
import { Input } from "../core/Input.js";
import { Game } from "../Game.js";
import { callToAsync, randomChance, updateLeaderboard, LeaderboardURL as url } from "./utils.js";
import * as cookies from "../utils/cookie.js"

export const LeaderboardURL = url;
export class GX_SDK_HOOKER {
  static isNewGame = true;
  static username;
  static gameInstance;
  static susMode = false;
  static gameCreateEvent(canvas) {
    const self = this;

    function startGame() {
      self.gameInstance = new Game(canvas);
      self.invokeEasterEgg();
      self.gameInstance.run();
    }

    const username = cookies.getCookie("username");
    if (username) {
      console.log("starting game user:", username);
      this.username = username;
      startGame();
      return;
    }

    document.getElementById("game-container").style.display = "none";
    const div = document.createElement("div");
    div.innerHTML = `<form id="form" style="color: white;"><label>Type your name: </label><input type="username" id="username" style="color: black;"></input><br><button type="submit" style="background-color: gray">Submit</button></form>`;
    document.body.prepend(div);
    document.getElementById("form").addEventListener("submit", (ev) => {
      ev.preventDefault();

      const username = document.getElementById("username").value.trim();
      if (username.length < 3) {
        alert("Name must be at least 3 characters long")
        return;
      }
      
      this.username = username;
      cookies.setCookie("username", this.username, 60 * 60 * 24) // expires in 1 day

      document.body.removeChild(div);
      document.getElementById("game-container").style.display = "";
      startGame();
    });
  }
  static gameLoadLevelEvent(prevLevel) {
    if (prevLevel === undefined && this.gameInstance.initialWorld === this.gameInstance.currentWorld && this.gameInstance.initialLevel === this.gameInstance.currentLevel)
      return;
    if (
      this.gameInstance.state === GAME_STATES.GAMEOVER ||
      this.gameInstance.state === GAME_STATES.DYING
    )
      return;

    const score = this.gameInstance.score;
    const coins = this.gameInstance.coinsCollected;
    const level = prevLevel ?? this.gameInstance.getProgressLevel();
    const health = this.gameInstance.player.health;
    const time = this.gameInstance.getElapsedTime();

    console.log(level);

    // New time each level
    this.gameInstance.timerStartedAt = performance.now();
    callToAsync(() => {
      updateLeaderboard(
        this.username,
        score,
        coins,
        level,
        health,
        time,
      );
    });
  }
  static gameDeathEvent(title, body, buttonContent) {
    if (this.susMode)
      body = `The sussiness overwhelmed you...<br/>Time: ${this.gameInstance.getFormattedTime()}<br/>Total Time: ${this.gameInstance.getFormattedTime(this.gameInstance.totalElapsedTime)}`;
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
