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
            entity.x += entity.getVelocityX();
            entity.y = entity.startY + Math.sin(Date.now() / 300) * 60;
            if (Math.abs(entity.x - entity.startX) > 200) entity.cvx *= -1;
        },
        collision: { stompable: true, damagePlayer: true, stompScore: 200 },
        asset: 'flyer',
        animations: { idle: { frames: ['flyer'], frameDuration: 8 }, fall: { frames: ['flyer'], frameDuration: 8 } },
        fallbackColor: 'red',
    },
    [ENTITY_TYPES.BOSS]: {
        width: 200,
        height: 155,
        maxHp: 11,
        cvx: 0,
        physicsMode: 'dynamic',

        update(entity, context) {
            entity.speed_mul = entity.hp >= entity.maxHp * .5 ? 1 : entity.hp >= entity.maxHp * .25 ? 1.2 : entity.hp > 1 ? 1.5 : 2.1;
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
                windup: 25,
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
