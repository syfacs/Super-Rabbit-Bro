import { ENTITY_TYPES } from '../config/constants.js';
import * as CustomMath from '../utils/math.js';

export const ENTITY_TYPES_DATA = Object.freeze({
    [ENTITY_TYPES.WALKER]: {
        width: 45,
        height: 40,
        maxHp: 1,
        cvx: -1.05,
        physicsMode: 'dynamic',
        ai(entity) {
            entity.maxMovement = entity.maxMovement ?? 150;
            if (Math.abs(entity.x - entity.startX) > entity.maxMovement) entity.cvx *= -1;
        },
        collision: { stompable: true, damagePlayer: true, stompScore: 200 },
        asset: 'walker',
        animations: { idle: { frames: ['walker'], frameDuration: 12 }, fall: { frames: ['walker'], frameDuration: 12 } },
        fallbackColor: 'orange',
    },
    [ENTITY_TYPES.FLYER]: {
        width: 45,
        height: 40,
        maxHp: 1,
        cvx: -1.4,
        physicsMode: 'kinematic',
        ai(entity) {
            entity.maxMovement = entity.maxMovement ?? 200;
            entity.x += entity.getVelocityX();
            entity.y = entity.startY + Math.sin(Date.now() / 300) * 60;
            if (Math.abs(entity.x - entity.startX) > entity.maxMovement) entity.cvx *= -1;
        },
        collision: { stompable: true, damagePlayer: true, stompScore: 200 },
        asset: 'flyer',
        animations: { idle: { frames: ['flyer'], frameDuration: 8 }, fall: { frames: ['flyer'], frameDuration: 8 } },
        fallbackColor: 'red',
    },
    [ENTITY_TYPES.THUNDRA_BEAST]: {
        width: 80,
        height: 55,
        maxHp: 1,
        cvx: -1.35,
        physicsMode: 'dynamic',
        ai(entity) {
            entity.maxMovement = entity.maxMovement ?? 180;
            if (Math.abs(entity.x - entity.startX) > entity.maxMovement) entity.cvx *= -1;
        },
        collision: { stompable: true, damagePlayer: true, stompScore: 400 },
        animations: { idle: { frames: [], frameDuration: 10 }, fall: { frames: [], frameDuration: 10 } },
        fallbackColor: '#dbeafe',
        asset: 'thundra_beast',
        // draw(ctx, entity) {
        //     const { x, y, width, height } = entity;
        //     const bob = Math.sin((entity.x + entity.y) * 0.04) * 2;
        //     const bodyX = x + width * 0.12;
        //     const bodyY = y + height * 0.2 + bob;
        //     const bodyW = width * 0.76;
        //     const bodyH = height * 0.68;

        //     ctx.save();
        //     ctx.fillStyle = '#e0f2fe';
        //     ctx.beginPath();
        //     ctx.roundRect(bodyX, bodyY, bodyW, bodyH, 18);
        //     ctx.fill();

        //     ctx.fillStyle = '#bae6fd';
        //     ctx.beginPath();
        //     ctx.moveTo(bodyX + 5, bodyY + 18);
        //     ctx.lineTo(bodyX - 7, bodyY - 4);
        //     ctx.lineTo(bodyX + 18, bodyY + 5);
        //     ctx.closePath();
        //     ctx.fill();
        //     ctx.beginPath();
        //     ctx.moveTo(bodyX + bodyW - 5, bodyY + 18);
        //     ctx.lineTo(bodyX + bodyW + 7, bodyY - 4);
        //     ctx.lineTo(bodyX + bodyW - 18, bodyY + 5);
        //     ctx.closePath();
        //     ctx.fill();

        //     const eyePulse = Math.sin((entity.x + entity.y) * 0.08) * 0.5 + 0.5;
        //     ctx.fillStyle = '#0f172a';
        //     ctx.beginPath(); ctx.arc(x + width * 0.36, y + height * 0.43 + bob, 5, 0, Math.PI * 2); ctx.fill();
        //     ctx.beginPath(); ctx.arc(x + width * 0.64, y + height * 0.43 + bob, 5, 0, Math.PI * 2); ctx.fill();
        //     ctx.fillStyle = `rgba(255,255,255,${0.45 + eyePulse * 0.4})`;
        //     ctx.beginPath(); ctx.arc(x + width * 0.38, y + height * 0.40 + bob, 2, 0, Math.PI * 2); ctx.fill();
        //     ctx.beginPath(); ctx.arc(x + width * 0.66, y + height * 0.40 + bob, 2, 0, Math.PI * 2); ctx.fill();

        //     ctx.strokeStyle = '#38bdf8';
        //     ctx.lineWidth = 5;
        //     ctx.beginPath();
        //     ctx.moveTo(bodyX + 5, y + height * 0.68 + bob);
        //     ctx.quadraticCurveTo(x + width / 2, y + height * 0.78 + bob, bodyX + bodyW - 5, y + height * 0.68 + bob);
        //     ctx.stroke();

        //     ctx.fillStyle = '#f8fafc';
        //     for (let i = 0; i < 5; i++) {
        //         const sx = x + 7 + i * 13;
        //         const sy = y + height * 0.84 + Math.sin((entity.x + i * 17) * 0.08) * 2;
        //         ctx.beginPath();
        //         ctx.arc(sx, sy, 2 + (i % 2), 0, Math.PI * 2);
        //         ctx.fill();
        //     }
        //     ctx.restore();
        // },
    },
    [ENTITY_TYPES.BOSS]: {
        width: 200,
        height: 155,
        maxHp: 10,
        cvx: 0,
        physicsMode: 'dynamic',

        update(entity, context) {
            entity.speed_mul = entity.hp >= entity.maxHp * .5 ? 1 : entity.hp >= entity.maxHp * .25 ? 1.2 : entity.hp > 1 ? 1.4 : 2.1;
        },

        collision: {
            stompable: true,
            damagePlayer: true,
            damage: 1, // how much damage the boss does to the player on contact
            stompScore: 5000,
            stun: 50, // how long the player gets stunned for
            bypassIFrame: false, // determines if the entity ignores the player iframe when damaging
            bypassImmunity: false, // determines if the damage bypasses the powerup "Shield"
            knockbackXMul: 1,
            knockbackYMul: 1,

            // custom entity damage function
            onStomp(entity, { player, game, effects, particles }) {
                entity.hp -= 1;
                entity.invulnTimer = 90;
                player.vy = player.jumpForce;
                effects.stomp();
                if (entity.hp <= 0) {
                    entity.markedForDeletion = true;
                    game.score += 5000;
                    particles.spawn(entity.x + entity.width / 2, entity.y + entity.height / 2, '#FBBF24', 80, 15);
                } else {
                    particles.spawn(entity.x + entity.width / 2, entity.y, '#FFF', 30);
                }
            },
        },
        asset: 'boss',
        animations: { idle: { frames: ['boss'], frameDuration: 10 }, fall: { frames: ['boss'], frameDuration: 10 } },
        fallbackColor: 'orange',
        drawOverlay(ctx, entity) {
            ctx.fillStyle = 'rgba(0,0,0,0.7)';
            ctx.fillRect(-40, -70, 80, 12);
            ctx.fillStyle = '#EF4444';
            ctx.fillRect(-38, -68, 76 * (entity.hp / entity.maxHp), 8);
        },
        actions: {
            MOVE: {
                animation: 'idle',
                weight: 1,
                endlag: 100,
                update(entity, { player }) {
                    entity.vx = (player.x > entity.x ? 2.6 : -2.6) * entity.speed_mul;
                    return entity.actionTimer >= 15; // move to the player for this long
                },
            },
            JUMP: {
                animation: 'fall',
                weight: 1,
                endlag: 5,
                allocate: entity => entity.grounded,
                update(entity) {
                    entity.vy = -18 * CustomMath.clamp(entity.speed_mul * .7, 1, 1.5);
                    return entity.actionTimer >= 10;
                },
            },
            CHARGE: {
                animation: 'idle',
                weight: 0.18,
                endlag: 20,
                windup: 35,
                endlag: (entity) => 100 / entity.speed_mul,
                allocate(entity, { player }) {
                    entity.chargeInitialDirection = player.x > entity.x ? 1 : -1;
                    return true;
                },
                onEndlag(entity, { actionTimer }) {
                    if (actionTimer === 1) entity.vx = 0;
                },
                onFinished(entity) {
                    entity.chargeInitialDirection = null;
                },
                update(entity) {
                    entity.vx = 8 * entity.chargeInitialDirection * Math.max(entity.speed_mul * .5, 1);
                    return entity.actionTimer >= 250;
                },
            },
            SPAWN_MINION: {
                weight: 0.08,
                endlag: 5,
                update(entity, { world }) {
                    world.entities.spawn({x: entity.x + 30, y: entity.y - 40, type: ENTITY_TYPES.WALKER});
                    return true;
                },
            },
        },
    },
});
