import { PHYSICS, PLAYER_STATES } from '../config/constants.js';
export class PlayerController {
    constructor({ input, effects, particles }) {
        this.input = input;
        this.effects = effects;
        this.particles = particles;
    }
    update(player, game) {
        if (game.state === 'DYING') {
            player.vy = Math.min(player.vy + PHYSICS.gravity, PHYSICS.terminalVelocity);
            player.updateState(game.state);
            return;
        }
        if (game.state !== 'PLAYING')
            return;
        if (player.invulnTimer > 0)
            player.invulnTimer--;
        if (player.knockbackTimer > 0) {
            player.knockbackTimer--;
            player.vx *= 0.95;
        }
        else {
            const speedMultiplier = player.powerUpModifiers?.speed ?? 1;
            if (this.input.keys.left) {
                player.vx = -player.speed * speedMultiplier;
                player.facingRight = false;
            }
            else if (this.input.keys.right) {
                player.vx = player.speed * speedMultiplier;
                player.facingRight = true;
            }
            else {
                player.vx *= player.surfaceFriction ?? PHYSICS.friction;
            }
            if (Math.abs(player.vx) < 0.1)
                player.vx = 0;
            if (this.input.keys.up && player.grounded) {
                this.input.consume('up');
                player.vy = player.jumpForce * (player.powerUpModifiers?.jumpForce ?? 1);
                player.grounded = false;
                player.supportPlatform = null;
                player.landedTimer = 0;
                player.setState(PLAYER_STATES.JUMP);
                this.particles.spawn(player.x + player.width / 2, player.y + player.height, '#FFF', 10, 3);
                this.effects.jump();
            }
        }
        player.vy = Math.min(player.vy + PHYSICS.gravity, PHYSICS.terminalVelocity);
    }
}
