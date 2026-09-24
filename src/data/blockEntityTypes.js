import { BLOCK_TYPES } from '../config/constants.js';
import { PLAYER_STATES } from '../config/constants.js';

export const BLOCK_ENTITY_TYPES = Object.freeze({
    [BLOCK_TYPES.SPIKE]: {
        collision: 'damage',
        animations: { idle: { frames: [], frameDuration: 10 } },
        defaultSize: { width: 20, height: 20 },
        onPlayerCollision: ({ entity, player, game, effects, particles }) => {
            player.takeDamage(entity.x + entity.width / 2, { game, effects, particles, collision: {
                bypassIFrame: entity.bypassIFrame,
                bypassImmunity: entity.bypassImmunity,
            } })
            if (entity.tpBackToSpawn === true && player.state !== PLAYER_STATES.DYING) {
                player.x = game.world.spawn.x;
                player.y = game.world.spawn.y;
            }
        },
        draw(ctx, entity) {
            ctx.fillStyle = '#94A3B8';
            for (let i = 0; i < entity.width; i += 20) {
                ctx.beginPath();
                ctx.moveTo(entity.x + i, entity.y + entity.height);
                ctx.lineTo(entity.x + i + 10, entity.y);
                ctx.lineTo(entity.x + i + 20, entity.y + entity.height);
                ctx.fill();
                ctx.fillStyle = '#CBD5E1';
                ctx.beginPath();
                ctx.moveTo(entity.x + i + 10, entity.y);
                ctx.lineTo(entity.x + i + 14, entity.y + entity.height);
                ctx.lineTo(entity.x + i + 20, entity.y + entity.height);
                ctx.fill();
                ctx.fillStyle = '#94A3B8';
            }
        },
    },
    [BLOCK_TYPES.LAVA]: {
        collision: 'damage',
        onPlayerCollision: ({ entity, player, game, effects, particles }) => {
            player.takeDamage(entity.x + entity.width / 2, { game, effects, particles, collision: {
                bypassIFrame: entity.bypassIFrame,
                bypassImmunity: entity.bypassImmunity,
            } })
            if (entity.tpBackToSpawn === true && player.state !== PLAYER_STATES.DYING) {
                player.x = game.world.spawn.x;
                player.y = game.world.spawn.y;
            }
        },
        draw(ctx, entity) {
            ctx.fillStyle = '#DC2626';
            ctx.fillRect(entity.x, entity.y, entity.width, entity.height);
            ctx.fillStyle = '#F59E0B';
            const wave = Math.sin(Date.now() / 200) * 4;
            ctx.fillRect(entity.x, entity.y, entity.width, 6 + wave);
        },
    },
    [BLOCK_TYPES.BOUNCE_LANTERN]: {
        collision: 'bounce',
        animations: { idle: { frames: [], frameDuration: 10 } },
        defaultSize: { width: 40, height: 50 },
        bounceForce: -30,
        onPlayerCollision: ({ entity, player, physics }) => physics.bouncePlayer(player, entity),
        draw(ctx, entity) {
            const pulse = Math.sin(Date.now() / 200) * 2;
            ctx.save();
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#EF4444';
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.ellipse(entity.x + 20, entity.y + 25, 20 + pulse, 25, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#F59E0B';
            ctx.fillRect(entity.x + 10, entity.y - 2, 20, 6);
            ctx.fillRect(entity.x + 10, entity.y + 46, 20, 6);
            ctx.strokeStyle = '#B91C1C';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(entity.x + 20, entity.y); ctx.lineTo(entity.x + 20, entity.y + 50); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(entity.x + 10, entity.y + 3); ctx.quadraticCurveTo(entity.x, entity.y + 25, entity.x + 10, entity.y + 47); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(entity.x + 30, entity.y + 3); ctx.quadraticCurveTo(entity.x + 40, entity.y + 25, entity.x + 30, entity.y + 47); ctx.stroke();
            ctx.restore();
        },
    },
    [BLOCK_TYPES.COLLECTIBLE]: {
        collision: 'collect',
        animations: { idle: { frames: [], frameDuration: 10 } },
        defaultSize: { width: 24, height: 24 },
        onPlayerCollision: ({ entity, game, effects, particles }) => {
            game.coinsCollected++;
            game.score += 50;
            effects.coin();
            particles.spawn(entity.x + 12, entity.y + 12, '#FCD34D', 15);
            entity.markedForDeletion = true;
        },
        update(entity) {
            entity.y = entity.baseY + Math.sin(Date.now() / 200) * 6;
        },
        draw(ctx, entity) {
            ctx.save();
            ctx.fillStyle = '#F59E0B'; ctx.beginPath(); ctx.arc(entity.x + 12, entity.y + 12, 12, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#B45309'; ctx.beginPath(); ctx.arc(entity.x + 12, entity.y + 12, 8, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#FCD34D'; ctx.fillRect(entity.x + 8, entity.y + 8, 8, 8);
            ctx.restore();
        },
    },
    [BLOCK_TYPES.PORTAL]: {
        collision: 'portal',
        defaultSize: { width: 100, height: 120 },
        onPlayerCollision: ({ game }) => game.requestLevelTransition(),
        draw(ctx, entity) {
            ctx.save();
            const alpha = (Math.sin(Date.now() / 150) + 1) / 2;
            ctx.fillStyle = `rgba(250, 204, 21, ${0.3 + alpha * 0.4})`;
            ctx.beginPath(); ctx.ellipse(entity.x + 50, entity.y + 60, 55, 75, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#7F1D1D';
            ctx.fillRect(entity.x, entity.y, 20, entity.height);
            ctx.fillRect(entity.x + entity.width - 20, entity.y, 20, entity.height);
            ctx.fillRect(entity.x - 10, entity.y, entity.width + 20, 25);
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(entity.x + 20, entity.y + 25, entity.width - 40, entity.height - 25);
            ctx.restore();
        },
    },
});
