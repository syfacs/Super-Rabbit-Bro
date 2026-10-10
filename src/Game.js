import { GAME_STATES, CAMERA } from './config/constants.js';
import { ASSET_URLS, loadAssets } from './config/assets.js';
import { WORLDS, LEVEL_SEQUENCE, getWorldLevelDefinition, getLevelIndex, getNextLevel } from './data/worlds.js';
import { PLAYER_ANIMATIONS } from './data/playerAnimations.js';
import { Input } from './core/Input.js';
import { AudioManager } from './core/AudioManager.js';
import { ParticleSystem } from './core/Particles.js';
import { Player } from './entities/Player.js';
import { PlayerController } from './controllers/PlayerController.js';
import { EntityController } from './controllers/EntityController.js';
import { PowerUpController } from './controllers/PowerUpController.js';
import { WorldController } from './controllers/WorldController.js';
import { PhysicsController } from './controllers/PhysicsController.js';
import { UIController } from './controllers/UIController.js';
import { BackgroundRenderer } from './render/BackgroundRenderer.js';
import { GX_SDK_HOOKER, LeaderboardURL } from './gx-sdk/hook.js';
import * as cookies from './utils/cookie.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: false });
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.state = GAME_STATES.START;
        this.currentLevel = LEVEL_SEQUENCE[0].level;
        this.currentWorld = LEVEL_SEQUENCE[0].world;
        this.score = 0;
        this.coinsCollected = 0;
        this.camera = { x: 0, y: 0, zoom: CAMERA.zoom, viewHeight: CAMERA.viewHeight };
        this.bounds = { minX: 0, maxX: 4000, minY: -1000, maxY: 1000 };
        this.spawn = { x: 0, y: 0 };
        this.world = { platforms: [], blockEntities: [] };
        this.animationId = null;
        this.transitionTimer = null;
        this.deathEffectTimer = 0;
        this.deathEffectDuration = 900;
        this.gameOverDelay = 1000;
        this.timerStartedAt = 0;
        this.elapsedTime = 0;
        this.totalElapsedTime = 0;
        this.initialLevel = LEVEL_SEQUENCE[0].level;
        this.initialWorld = LEVEL_SEQUENCE[0].world;
        this.playerStats = { max_health: 5 };
        this.lastTime = 0;
        this.accumulator = 0;
        this.FIXED_TIMESTEP = 1000 / 155;
        this.MAX_FRAME_DELTA = 250;
        
        this.input = new Input();
        this.audio = new AudioManager();
        this.effects = this.audio.createEffects();
        this.particles = new ParticleSystem();
        this.player = new Player({ max_health: 5, health: 5 });
        this.playerController = new PlayerController({ input: this.input, effects: this.effects, particles: this.particles });
        this.entityController = new EntityController();
        this.powerUpController = new PowerUpController();
        this.worldController = new WorldController();
        this.physics = new PhysicsController({ effects: this.effects, particles: this.particles });
        this.ui = new UIController();
        this.background = new BackgroundRenderer({ ctx: this.ctx });
        this.assets = loadAssets(ASSET_URLS);
        
        window.addEventListener('resize', () => this.resize());
        window.matchMedia('(max-width: 900px), (pointer: coarse)').addEventListener?.('change', () => this.updateCameraZoom());
        document.getElementById('start-btn')?.addEventListener('click', () => this.startOrRestart());
        document.getElementById('menu-btn')?.addEventListener('click', (event) => {
            event.preventDefault();
            window.location.reload();
        });
        document.getElementById('logout-btn')?.addEventListener('click', (event) => {
            event.preventDefault();

            cookies.removeCookie("username")
            window.location.reload();
        });
        document.getElementById('leaderboard-btn')?.addEventListener('click', (event) => {
            event.preventDefault();
            window.open(LeaderboardURL);
        });
        document.getElementById('restart-btn')?.addEventListener('click', () => this.restartLevel());
        this.resize();
        this.updateCameraZoom();
    }

    isMobile() {
        return window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
    }

    updateCameraZoom() {
        const mobile = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;;
        this.camera.zoom = mobile ? CAMERA.mobileZoom : CAMERA.zoom;
        this.camera.viewHeight = mobile ? CAMERA.mobileViewHeight : CAMERA.viewHeight;
        this.updateCamera();
    }
    
    updateCamera() {
        const viewWidth = this.width / this.camera.zoom;
        const viewHeight = this.height / this.camera.zoom;
        const targetX = Math.max(this.bounds.minX - 100, Math.min(this.player.x - viewWidth / 2, this.bounds.maxX - viewWidth + 100));
        const targetY = Math.max(this.bounds.minY, Math.min(this.player.y - viewHeight / this.camera.viewHeight, this.bounds.maxY - viewHeight + 200));
        this.camera.x += (targetX - this.camera.x) * 0.12;
        this.camera.y += (targetY - this.camera.y) * 0.12;
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.background.resize(this.width, this.height);
    }

    startOrRestart() {
        clearTimeout(this.transitionTimer);
        this.transitionTimer = null;
        this.audio.init();
        this.ui.hideOverlay();
        this.score = 0;
        this.coinsCollected = 0;
        this.currentLevel = this.initialLevel;
        this.currentWorld = this.initialWorld;
        this.elapsedTime = 0;
        this.totalElapsedTime = 0;
        this.timerStartedAt = performance.now();
        this.lastTime = 0;
        this.accumulator = 0;
        this.deathEffectTimer = 0;
        this.player.resetStats(this.playerStats);
        this.loadLevel(this.initialLevel, this.initialWorld);
        this.state = GAME_STATES.PLAYING;
        if (!this.animationId) this.animationId = requestAnimationFrame(this.loop);
    }

    restartLevel() {
        this.startOrRestart();
    }

    getWorldName(worldId = this.currentWorld) {
        return WORLDS[worldId].name;
    }

    getProgressLevel() {
        // Keep the leaderboard's numeric level field unique across worlds.
        return getLevelIndex(this.currentWorld, this.currentLevel) + 1;
    }

    loadLevel(levelNumber, worldId = this.currentWorld) {
        if (!WORLDS[worldId]?.levels[levelNumber]) return false;
        
        const definition = getWorldLevelDefinition(worldId, levelNumber);
        this.currentLevel = levelNumber;
        this.currentWorld = worldId;
        this.particles.clear();
        this.entityController.entities.length = 0;
        this.powerUpController.clear();
        this.world = this.worldController.build(definition);
        this.bounds = this.world.bounds;
        this.spawn = this.world.spawn;
        this.player.speed = this.player.defaultSpeed;
        this.player.jumpForce = this.player.defaultJumpForce;

        // reset elapsed time
        this.elapsedTime = 0;

        definition.on_init?.({...this, level_definition: definition});

        for (const enemy of definition.enemies ?? []) this.entityController.spawn(enemy);
        for (const powerUp of definition.powerUps ?? []) this.powerUpController.spawn(powerUp);

        this.player.x = this.spawn.x;
        this.player.y = this.spawn.y;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.grounded = false;
        this.player.groundPlatform = null;
        this.player.surfaceFriction = 0.82;

        const viewWidth = this.width / this.camera.zoom;
        const viewHeight = this.height / this.camera.zoom;
        this.camera.x = this.player.x - viewWidth / 2;
        this.camera.y = this.player.y - viewHeight / 1.5;
        if (this.world.music) this.audio.setMusic(this.world.music);
        else this.audio.stopMusic();
        this.ui.update(this.player, this);

        return true;
    }

    requestLevelTransition() {
        if (this.state !== GAME_STATES.PLAYING || this.transitionTimer) return;
        const next = getNextLevel(this.currentWorld, this.currentLevel);
        if (!next) {
            this.finishAdventure();
            return;
        }
        this.state = GAME_STATES.TRANSITION;
        this.effects.coin();
        this.transitionTimer = setTimeout(() => {
            this.transitionTimer = null;
            GX_SDK_HOOKER.gameLoadLevelEvent(this.getProgressLevel());
            const success = this.loadLevel(next.level, next.world);
            if (success === true) {
                this.state = GAME_STATES.PLAYING;
            }
        }, 1500);
    }

    finishAdventure() {
        this.effects.win();
        this.timerStartedAt = 0;
        this.state = GAME_STATES.VICTORY;
        this.ui.showOverlay('Victory!', `You completed every world and saved the festival!<br/>Time: ${this.getFormattedTime()}<br/>Total Time: ${this.getFormattedTime(this.totalElapsedTime)}<br/>Score: ${this.score}<br/>Game by <b style="color: red">Nicholas Lim</b> and <b style="color: red">Chan Guo Xin</b>`, 'Play Again');
        GX_SDK_HOOKER.gameLoadLevelEvent(this.getProgressLevel());
    }

    beginDeathSequence() {
        if (this.state === GAME_STATES.DYING || this.state === GAME_STATES.GAMEOVER) return;
        this.state = GAME_STATES.DYING;
        this.deathEffectTimer = 0;
    }

    finishDeathSequence() {
        this.effects.gameover();
        this.state = GAME_STATES.GAMEOVER;
        GX_SDK_HOOKER.gameDeathEvent('Game Over', `The mooncakes overwhelmed you...<br/>Time: ${this.getFormattedTime()}<br/>Total Time: ${this.getFormattedTime(this.totalElapsedTime)}`, 'Restart Level');
    }

    getElapsedTime() {
        if (!this.timerStartedAt) return this.elapsedTime;
        if (this.state === GAME_STATES.START) return 0;
        return this.elapsedTime;
    }

    getFormattedTime(e) {
        const elapsed = e ?? this.getElapsedTime(); 
        const totalSeconds = Math.max(0, Math.floor(elapsed / 1000));
        const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const seconds = (totalSeconds % 60).toString().padStart(2, '0');
        const centiseconds = Math.floor((elapsed % 1000) / 10).toString().padStart(2, '0');
        return `${minutes}:${seconds}.${centiseconds}`;
    }

    handleInteractions() {
        const context = { game: this, effects: this.effects, particles: this.particles, physics: this.physics };
        this.physics.resolveWorldBounds(this.player, this.bounds);
        if (this.physics.resolvePit(this.player, { ...context, bounds: this.bounds, spawn: this.spawn })) return;
        this.physics.resolvePlayerBlockEntities(this.player, this.world.blockEntities, context);
        this.physics.resolvePlayerEntities(this.player, this.entityController.entities, context);
        this.powerUpController.resolvePlayer(this.player, context);
        this.world.blockEntities = this.world.blockEntities.filter(entity => !entity.markedForDeletion);

        const definition = getWorldLevelDefinition(this.currentWorld, this.currentLevel);
        if (definition.completion === 'defeatEnemies' && this.entityController.entities.length === 0 && this.state === GAME_STATES.PLAYING) {
            this.requestLevelTransition();
        }
        this.ui.update(this.player, this);
    }

    update(deltaTime = this.FIXED_TIMESTEP) {
        if (this.input.consume('restart')) this.restartLevel();
        if (this.input.consume('logPos')) console.log(`x: ${this.player.x}, y: ${this.player.y}`);

        this.particles.update();

        if (this.state === GAME_STATES.PLAYING) {
            this.FIXED_TIMESTEP = 1000 / (this.isMobile() ? 140 : 155);
            this.elapsedTime += deltaTime;
            this.totalElapsedTime += deltaTime;

            const level_definition = getWorldLevelDefinition(this.currentWorld, this.currentLevel);
            level_definition.update?.({...this, level_definition});

            this.playerController.update(this.player, this);
            this.world.platforms.forEach(platform => platform.update(this));
            const entityContext = {
                game: this,
                player: this.player,
                world: { ...this, entities: this.entityController },
                physics: this.physics,
            };
            this.entityController.update(entityContext);
            this.player.wasGrounded = this.player.grounded;
            this.physics.updatePlayer(this.player, this.world);
            this.player.updateState(this.state);
            this.player.updateAnimation(PLAYER_ANIMATIONS);
            this.physics.updateEntities(this.entityController.entities, this.world);
            this.world.blockEntities.forEach(block => block.update({ game: this, player: this.player }));
            this.powerUpController.update({ game: this, player: this.player, effects: this.effects, particles: this.particles });
            this.handleInteractions();
            this.updateCamera();
        } else if (this.state === GAME_STATES.DYING) {
            this.playerController.update(this.player, this);
            this.player.updateState(this.state);
            this.player.updateAnimation(PLAYER_ANIMATIONS);
            this.player.y += this.player.vy;
            this.player.deathRotation += 0.11;
            this.deathEffectTimer += deltaTime;
            if (this.deathEffectTimer >= this.deathEffectDuration + this.gameOverDelay) this.finishDeathSequence();
        }
    }

    draw() {
        const ctx = this.ctx;
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, this.width, this.height);
        this.background.draw({ width: this.width, height: this.height, camera: this.camera, level: this.currentLevel, definition: getWorldLevelDefinition(this.currentWorld, this.currentLevel) });

        ctx.save();
        ctx.translate(this.width / 2, this.height / 2);
        ctx.scale(this.camera.zoom, this.camera.zoom);
        ctx.translate(-this.camera.x - (this.width / this.camera.zoom) / 2, -this.camera.y - (this.height / this.camera.zoom) / 2);
        this.world.blockEntities.forEach(entity => entity.draw(ctx, this.assets));
        this.world.platforms.forEach(platform => platform.draw(ctx, this.assets));
        this.powerUpController.draw(ctx, this.assets);
        this.entityController.draw(ctx, this.assets);
        this.particles.draw(ctx);
        if ([GAME_STATES.PLAYING, GAME_STATES.TRANSITION, GAME_STATES.DYING].includes(this.state)) {
            if (this.state === GAME_STATES.DYING) this.player.deathRotation += 0;
            this.player.draw(ctx, this.assets, PLAYER_ANIMATIONS, this.state === GAME_STATES.DYING);
        }
        ctx.restore();

        if (this.state === GAME_STATES.TRANSITION) {
            ctx.fillStyle = 'rgba(0,0,0,0.85)';
            ctx.fillRect(0, 0, this.width, this.height);
            ctx.fillStyle = '#FCD34D';
            ctx.font = `${Math.min(50, this.width / 20)}px Fredoka One`;
            ctx.textAlign = 'center';
            const next = getNextLevel(this.currentWorld, this.currentLevel);
            ctx.fillText(`Entering World ${this.getWorldName(next.world)} — Level ${next.level}...`, this.width / 2, this.height / 2, this.width - 40);
        }

        this.drawDeathEffect();
    }

    drawDeathEffect() {
        if (this.state !== GAME_STATES.DYING && this.deathEffectTimer <= 0) return;
        const ctx = this.ctx;
        
        // Calculate progress (0 to 1)
        const progress = Math.min(1, this.deathEffectTimer / this.deathEffectDuration);
        
        // Ensure the starting circle is big enough to cover the screen corners 
        const maxRadius = Math.hypot(this.width, this.height); 
        
        // FIX 1: Multiply by (1 - progress) so it shrinks from maxRadius down to 0
        // Note: If your timer counts DOWN instead of UP, change (1 - progress) back to just (progress)
        const radius = Math.max(0, maxRadius * (1 - progress));
        
        // Calculate the player's position relative to the screen/camera
        const centerX = (this.player.x + this.player.width / 2) - this.camera.x;
        const centerY = (this.player.y + this.player.height / 2) - this.camera.y;

        ctx.save();
        
        // FIX 2: Reset the canvas transform. 
        // This ignores any camera translations applied earlier in your render loop,
        // ensuring the black rectangle perfectly covers the screen and the circle centers properly.
        ctx.setTransform(1, 0, 0, 1, 0, 0); 
        // (Note: you can also use ctx.resetTransform() if you don't need to support very old browsers)

        ctx.fillStyle = '#000';
        ctx.beginPath();
        
        // Draw the screen-sized black rectangle
        ctx.rect(0, 0, this.width, this.height);
        
        // Cut out the circle (the 'true' argument draws it counter-clockwise, 
        // which combined with 'evenodd' creates the transparent hole)
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2, true);
        
        ctx.fill('evenodd');
        ctx.restore();
    }

    loop = (currentTime) => {
        if (!this.lastTime) this.lastTime = currentTime;

        const frameDelta = Math.min(currentTime - this.lastTime, this.MAX_FRAME_DELTA);
        this.lastTime = currentTime;
        this.accumulator += frameDelta;

        while (this.accumulator >= this.FIXED_TIMESTEP) {
            this.update(this.FIXED_TIMESTEP);
            this.accumulator -= this.FIXED_TIMESTEP;
        }

        this.draw();
        this.animationId = requestAnimationFrame(this.loop);
    };

    run() {
        this.audio.setMusic('audio/Super Mario 64 Music - File Select EXTENDED.mp3');
        this.ui.update(this.player, this);
        this.draw();
    }
}
