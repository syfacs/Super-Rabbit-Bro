export class UIController {
    constructor() {
        this.health = document.getElementById('health-display');
        this.score = document.getElementById('score-display');
        this.coins = document.getElementById('coin-display');
        this.level = document.getElementById('level-display');
        this.world = document.getElementById('world-display');
        this.timer = document.getElementById('timer-display');
        this.overlay = document.getElementById('screen-overlay');
        this.title = document.getElementById('overlay-title');
        this.description = document.getElementById('overlay-desc');
        this.button = document.getElementById('start-btn');
    }

    update(player, game) {
        const currentHealth = Math.max(0, player.health);
        this.health.textContent = Array.from({ length: player.max_health }, (_, i) => i < currentHealth ? '❤️' : '🖤').join('');
        this.score.textContent = game.score;
        this.coins.textContent = game.coinsCollected;
        this.level.textContent = game.currentLevel;
        if (this.world) this.world.textContent = game.getWorldName();
        if (this.timer) this.timer.textContent = game.getFormattedTime();
    }

    showOverlay(title, description, buttonText) {
        this.title.textContent = title;
        this.description.innerHTML = description;
        this.button.textContent = buttonText;
        this.overlay.classList.remove('hidden');
    }

    hideOverlay() {
        this.overlay.classList.add('hidden');
    }
}
