import { PLAYER_STATES } from '../config/constants.js';
import { SpriteSheetController } from '../core/SpriteSheetController.js';
import { assign as objectAssign } from '../utils/object.js';

export class Player {
    constructor(options = {}) {
        objectAssign(this, {
            x: 0, y: 0, width: 64, height: 44,
            grounded: false, wasGrounded: false, facingRight: true,
            speed: 5.5, jumpForce: -14.5,
            defaultSpeed: 5.5, defaultJumpForce: -14.5,

            // dynamic velocity
            vx: 0, vy: 0,

            // constant velocity
            cvx: 0, cvy: 0,
            
            max_health: 3, health: 3,
            invulnTimer: 0, knockbackTimer: 0, deathRotation: 0,
            iframe: 90, stun: 38,
            state: PLAYER_STATES.IDLE,
            previousState: PLAYER_STATES.IDLE,
            landedTimer: 0,
            animation: PLAYER_STATES.IDLE,
            basePowerUpModifiers: { speed: 1, jumpForce: 1, damageImmune: false },
            powerUpModifiers: { speed: 1, jumpForce: 1, damageImmune: false },
            powerUpTimers: {},
        });
        objectAssign(this, options);
        this.sprite = new SpriteSheetController();
    }

    getVelocityX() {
        return this.vx + this.cvx
    }

    getVelocityY() {
        return this.vy + this.cvy
    }

    resetStats(options = {}) {
        objectAssign(this, options);
        this.health = this.max_health;
        this.vx = 0;
        this.vy = 0;
        this.grounded = false;
        this.wasGrounded = false;
        this.groundPlatform = null;
        this.supportPlatform = null;
        this.speed = this.defaultSpeed;
        this.jumpForce = this.defaultJumpForce;
        this.invulnTimer = 0;
        this.knockbackTimer = 0;
        this.deathRotation = 0;
        this.landedTimer = 0;
        this.state = PLAYER_STATES.IDLE;
        this.previousState = PLAYER_STATES.IDLE;
        this.animation = PLAYER_STATES.IDLE;
        this.powerUpModifiers = {};
        objectAssign(this.powerUpModifiers, this.basePowerUpModifiers);
        this.powerUpTimers = {};
    }

    updateState(gameState) {
        if (gameState === 'DYING' || this.health <= 0) {
            this.setState(PLAYER_STATES.DYING);
            return;
        }

        if (this.landedTimer > 0) {
            this.landedTimer--;
            if (this.landedTimer === 0) this.previousState = PLAYER_STATES.LANDED;
        }

        if (this.grounded && !this.wasGrounded) {
            this.landedTimer = 6;
            this.setState(PLAYER_STATES.LANDED);
            return;
        }

        if (!this.grounded) {
            this.setState(this.getVelocityY() < 0 ? PLAYER_STATES.JUMP : PLAYER_STATES.FALLING);
            return;
        }

        if (this.landedTimer > 0) return;
        if (this.getVelocityX() < -0.2) this.setState(PLAYER_STATES.MOVING_LEFT);
        else if (this.getVelocityX() > 0.2) this.setState(PLAYER_STATES.MOVING_RIGHT);
        else this.setState(PLAYER_STATES.IDLE);
    }

    setState(state) {
        if (this.state === state) return;
        this.previousState = this.state;
        this.state = state;
    }

    updateAnimation(animations) {
        const animation = animations?.[this.state] ?? animations?.[PLAYER_STATES.IDLE];
        this.animation = animation ? this.state : PLAYER_STATES.IDLE;
        this.sprite.update(animation);
    }

    takeDamage(sourceX, { game, effects, particles, collision = {} }) {
        const bypassIFrame = collision.bypassIFrame === true;
        if ((!bypassIFrame && this.invulnTimer > 0) || (collision.bypassImmunity !== true && this.powerUpModifiers.damageImmune) || game.state !== 'PLAYING') return;
        this.health -= collision.damage ?? 1;

        if (this.health <= 0) {
            this.die({ game, effects });
            return;
        }

        this.invulnTimer = !bypassIFrame ? this.iframe : this.invulnTimer;
        this.knockbackTimer = collision.stun ?? !bypassIFrame ? this.stun : this.knockbackTimer;
        this.vy = -10 * (collision.knockbackYMul ?? 1);
        this.vx = (this.x < sourceX ? -10 : 10) * (collision.knockbackXMul ?? 1);
        effects.hurt();
        particles.spawn(this.x + this.width / 2, this.y + this.height / 2, '#EF4444', 40);
    }

    die({ game, effects }) {
        if (game.state === 'DYING' || game.state === 'GAMEOVER') return;
        if (this.y > game.camera.y + game.height) this.y = game.camera.y + game.height;
        this.health = 0;
        this.setState(PLAYER_STATES.DYING);
        game.beginDeathSequence();
        this.vy = -20;
        this.vx = 0;
        this.invulnTimer = 0;
        this.deathRotation = 0;
        effects.death();
    }

    draw(ctx, assets, animations, dying = false) {
        if (this.invulnTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0 && !dying) return;
        const rotation = dying ? this.deathRotation : 0;
        const animation = animations?.[this.animation];
        if (animation && this.sprite.draw(ctx, assets, this.x, this.y, this.width, this.height, {
            flipX: !this.facingRight,
            rotation,
        })) return;
        const image = assets?.player;
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        if (dying) ctx.rotate(rotation);
        else if (!this.facingRight) ctx.scale(-1, 1);
        if (image?.complete && image.naturalWidth > 0) ctx.drawImage(image, -this.width / 2, -this.height / 2, this.width, this.height);
        else {
            ctx.fillStyle = 'white';
            ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        }
        ctx.restore();
    }
}
