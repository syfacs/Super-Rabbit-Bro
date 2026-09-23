import { POWERUP_TYPES } from '../config/constants.js';
const collectParticles = (particles, player, color) => {
    particles.spawn(player.x + player.width / 2, player.y + player.height / 2, color, 20);
};
export const POWER_UP_TYPES_DATA = Object.freeze({
    [POWERUP_TYPES.HEALTH]: {
        width: 28, height: 28, asset: 'powerUpHealth', duration: 0, score: 100,
        onCollect({ player, game, effects, particles }) {
            player.health = Math.min(player.max_health, player.health + 1);
            game.score += 100;
            effects.coin?.();
            collectParticles(particles, player, '#EF4444');
        },
        drawFallback(ctx, powerUp) {
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, powerUp.width / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.fillRect(powerUp.x + 12, powerUp.y + 6, 4, 16);
            ctx.fillRect(powerUp.x + 6, powerUp.y + 12, 16, 4);
        },
    },
    [POWERUP_TYPES.SPEED]: {
        width: 28, height: 28, asset: 'powerUpSpeed', duration: 600, score: 150,
        modifiers: { speed: 1.5 },
        onCollect({ player, game, effects, particles }) {
            game.score += 150;
            effects.coin?.();
            collectParticles(particles, player, '#FCD34D');
        },
        drawFallback(ctx, powerUp) {
            ctx.fillStyle = '#FCD34D';
            ctx.beginPath();
            ctx.moveTo(powerUp.x + 4, powerUp.y + 18);
            ctx.lineTo(powerUp.x + 14, powerUp.y + 4);
            ctx.lineTo(powerUp.x + 13, powerUp.y + 13);
            ctx.lineTo(powerUp.x + 24, powerUp.y + 13);
            ctx.lineTo(powerUp.x + 14, powerUp.y + 26);
            ctx.lineTo(powerUp.x + 15, powerUp.y + 18);
            ctx.closePath();
            ctx.fill();
        },
    },
    [POWERUP_TYPES.JUMP]: {
        width: 28, height: 28, asset: 'powerUpJump', duration: 600, score: 150,
        modifiers: { jumpForce: 1.25 },
        onCollect({ player, game, effects, particles }) {
            game.score += 150;
            effects.coin?.();
            collectParticles(particles, player, '#A78BFA');
        },
        drawFallback(ctx, powerUp) {
            ctx.fillStyle = '#A78BFA';
            ctx.beginPath();
            ctx.arc(powerUp.x + 14, powerUp.y + 14, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 18px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('↑', powerUp.x + 14, powerUp.y + 20);
        },
    },
    [POWERUP_TYPES.SHIELD]: {
        width: 30, height: 30, asset: 'powerUpShield', duration: 480, score: 200,
        modifiers: { damageImmune: true },
        onCollect({ player, game, effects, particles }) {
            game.score += 200;
            effects.coin?.();
            collectParticles(particles, player, '#60A5FA');
        },
        drawFallback(ctx, powerUp) {
            ctx.strokeStyle = '#60A5FA';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(powerUp.x + 15, powerUp.y + 15, 11, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = 'rgba(96,165,250,0.25)';
            ctx.fill();
        },
    },
});
