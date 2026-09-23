import { PLATFORM_ATTRIBUTES, PLATFORM_TYPES } from '../config/constants.js';
export const PLATFORM_ATTRIBUTES_DATA = Object.freeze({
    [PLATFORM_ATTRIBUTES.GHOST]: {
        collision: 'none',
        friction: 0,
    },
    [PLATFORM_ATTRIBUTES.PLATFORM]: {
        collision: 'top',
    },
    [PLATFORM_ATTRIBUTES.SOLID]: {
        collision: 'solid',
    },
    [PLATFORM_ATTRIBUTES.ICE]: {
        collision: 'solid',
        friction: 0.985,
        subFriction: 0.985,
        logic(platform, context) {
            context.playerFriction = platform.getAttributeValue(PLATFORM_ATTRIBUTES.ICE, 'subFriction', context.playerFriction);
        },
    },
});
export const PLATFORM_TYPES_DATA = Object.freeze({
    [PLATFORM_TYPES.GRASS]: {
        attributes: [PLATFORM_ATTRIBUTES.SOLID],
        friction: 0.82,
        animations: { idle: { frames: [], frameDuration: 10 } },
        draw(ctx, platform) {
            ctx.fillStyle = '#654321';
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            ctx.fillStyle = '#4a3018';
            for (let i = 0; i < platform.width; i += 30) {
                for (let j = 20; j < platform.height; j += 30)
                    ctx.fillRect(platform.x + i + (j % 2) * 15, platform.y + j, 6, 6);
            }
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(platform.x, platform.y, platform.width, 18);
            ctx.fillStyle = '#22c55e';
            for (let i = 5; i < platform.width; i += 15)
                ctx.fillRect(platform.x + i, platform.y + 18, 4, 6);
        },
    },
    [PLATFORM_TYPES.CLOUD]: {
        attributes: [PLATFORM_ATTRIBUTES.SOLID],
        friction: 0.82,
        animations: { idle: { frames: [], frameDuration: 10 } },
        draw(ctx, platform) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.beginPath();
            ctx.roundRect(platform.x, platform.y, platform.width, platform.height, 25);
            ctx.fill();
            ctx.fillStyle = 'rgba(240, 248, 255, 0.6)';
            ctx.beginPath();
            ctx.roundRect(platform.x + 5, platform.y + 10, platform.width - 10, platform.height - 15, 20);
            ctx.fill();
        },
    },
    [PLATFORM_TYPES.STONE]: {
        attributes: [PLATFORM_ATTRIBUTES.SOLID],
        friction: 0.82,
        animations: { idle: { frames: [], frameDuration: 10 } },
        draw(ctx, platform) {
            ctx.fillStyle = '#475569';
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            ctx.fillStyle = '#334155';
            ctx.fillRect(platform.x, platform.y, platform.width, 8);
            ctx.fillStyle = '#1e293b';
            for (let j = 18; j < platform.height; j += 25) {
                ctx.fillRect(platform.x, platform.y + j, platform.width, 2);
                const offset = ((j / 25) % 2 === 0) ? 0 : 20;
                for (let i = 0; i < platform.width; i += 40) {
                    if (platform.x + i + offset < platform.x + platform.width)
                        ctx.fillRect(platform.x + i + offset, platform.y + j - 23, 2, 23);
                }
            }
        },
    },
});
