import { GAME_STATES } from "../config/constants.js";
import { callToAsync, randomChance, updateLeaderboard } from "./utils.js";
export class GX_SDK_HOOKER {
    static isNewGame = true;
    static username;
    static gameInstance;
    static gameCreateEvent(game) {
        while (true) {
            var input = prompt("Please enter your username");
            if (input === null || input.trim() === null)
                continue;
            this.username = input;
            this.gameInstance = game;
            this.gameInstance.run();
            break;
        }
    }
    static gameStartEvent() {
        if (this.isNewGame == true) {
            this.isNewGame = false;
            return;
        }
        if (this.gameInstance.state === GAME_STATES.DYING || this.gameInstance.state === GAME_STATES.GAMEOVER)
            return;
        callToAsync(() => {
            updateLeaderboard(this.username, this.gameInstance.score, this.gameInstance.coinsCollected, this.gameInstance.currentLevel, this.gameInstance.playerStats.health, this.gameInstance.getElapsedTime());
        });
    }
    static gameLoadLevelEvent() {
        this.gameStartEvent();
    }
    static invokeEasterEgg() {
        if (randomChance(1, 1000) == 1) {
            this.gameInstance.ui.title.innerHTML = "I am depressed";
        }
    }
}
